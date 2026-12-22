import { auth } from "@/server/auth";

export interface AdminIdentity {
  adminUserId: string;
  oidcSub: string;
  label: string;
}

export async function requireAdminIdentity(): Promise<AdminIdentity> {
  const user = (await auth())?.user;
  if (!user?.adminUserId || !user.oidcSub) {
    throw new Error("Admin identity required but no session is active");
  }
  return {
    adminUserId: user.adminUserId,
    oidcSub: user.oidcSub,
    label: user.email ?? user.name ?? user.oidcSub,
  };
}
