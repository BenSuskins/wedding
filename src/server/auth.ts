import NextAuth, {
  type DefaultSession,
  type NextAuthConfig,
  type NextAuthResult,
} from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { createAdminPasswordCheck } from "@/server/admin-password";
import { authConfig } from "@/server/auth.config";
import { getPrismaClient } from "@/server/db";
import { getAuthEnv } from "@/server/env";

declare module "next-auth" {
  interface Session {
    // Both ids are missing until sign-in has recorded the admin.
    user?: {
      adminUserId?: string;
      oidcSub?: string;
    } & DefaultSession["user"];
  }
}

type AuthEnv = ReturnType<typeof getAuthEnv>;
type Callbacks = Required<NonNullable<NextAuthConfig["callbacks"]>>;

interface AdminJwtFields {
  adminUserId?: string;
  oidcSub?: string;
}

const credentialsSub = "credentials:admin";

function buildProviders(env: AuthEnv): NextAuthConfig["providers"] {
  const providers: NextAuthConfig["providers"] = [];
  if (env.oidcIssuer && env.oidcClientId && env.oidcClientSecret)
    providers.push({
      id: "oidc",
      name: "SSO",
      type: "oidc",
      issuer: env.oidcIssuer,
      clientId: env.oidcClientId,
      clientSecret: env.oidcClientSecret,
      checks: ["pkce", "state"],
    });
  if (env.adminPassword) {
    const isAdminPassword = createAdminPasswordCheck(env.adminPassword);
    providers.push(
      Credentials({
        id: "credentials",
        credentials: { password: {} },
        authorize(credentials) {
          if (!isAdminPassword(credentials.password)) return null;
          return { id: credentialsSub, name: "Admin" };
        },
      }),
    );
  }
  return providers;
}

/** Records the sign-in, so audit entries can refer to a stable admin id. */
async function recordAdmin(
  oidcSub: string,
  email: string | null,
): Promise<AdminJwtFields> {
  const lastSeenAt = new Date();
  const adminUser = await getPrismaClient().adminUser.upsert({
    where: { oidcSub },
    create: { oidcSub, email, lastSeenAt },
    update: { email, lastSeenAt },
  });
  return { adminUserId: adminUser.id, oidcSub };
}

const jwt: Callbacks["jwt"] = async ({ token, account, profile }) => {
  // Auth.js passes an account only while someone is signing in.
  if (!account) return token;
  if (account.provider === "credentials")
    return { ...token, ...(await recordAdmin(credentialsSub, null)) };
  if (!profile?.sub) return token;
  const email = typeof profile.email === "string" ? profile.email : null;
  return {
    ...token,
    ...(await recordAdmin(profile.sub, email)),
    ...(email ? { email } : {}),
    ...(typeof profile.name === "string" ? { name: profile.name } : {}),
  };
};

const session: Callbacks["session"] = ({ session: current, token }) => {
  const { adminUserId, oidcSub } = token as typeof token & AdminJwtFields;
  if (adminUserId) current.user.adminUserId = adminUserId;
  if (oidcSub) current.user.oidcSub = oidcSub;
  return current;
};

function buildNextAuth(): NextAuthResult {
  const env = getAuthEnv();
  return NextAuth({
    ...authConfig,
    secret: env.authSecret,
    providers: buildProviders(env),
    callbacks: { ...authConfig.callbacks, jwt, session },
  });
}

// Lazy singleton — Next.js page-data collection at build time imports this
// module before env vars are available; deferring construction means the
// env check happens on first request instead.
let cached: NextAuthResult | undefined;
function getNextAuth(): NextAuthResult {
  if (!cached) cached = buildNextAuth();
  return cached;
}

export const handlers: NextAuthResult["handlers"] = {
  GET: (req) => getNextAuth().handlers.GET(req),
  POST: (req) => getNextAuth().handlers.POST(req),
};

export const auth: NextAuthResult["auth"] = ((...args: unknown[]) =>
  // @ts-expect-error — NextAuthResult["auth"] is an overloaded callable; we forward args verbatim.
  getNextAuth().auth(...args)) as NextAuthResult["auth"];

export const signIn: NextAuthResult["signIn"] = ((...args: unknown[]) =>
  // @ts-expect-error — see auth above.
  getNextAuth().signIn(...args)) as NextAuthResult["signIn"];

export const signOut: NextAuthResult["signOut"] = ((...args: unknown[]) =>
  // @ts-expect-error — see auth above.
  getNextAuth().signOut(...args)) as NextAuthResult["signOut"];
