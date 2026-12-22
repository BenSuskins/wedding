import type { Event, Guest, PrismaClient } from "@prisma/client";
import { err, ok, ResultAsync, type Result } from "neverthrow";

import type { Clock } from "@/lib/clock";
import { notFoundError } from "@/lib/content/errors";
import type { EventRecord } from "@/lib/content/event";
import type { GuestRecord, InviteRecord } from "@/lib/invite/invite";
import type {
  InviteTokenError,
  InviteTokenPayload,
  InviteTokenSigner,
} from "@/lib/invite-token";
import { unexpectedError } from "@/lib/result";

import { getRsvpDeadlineStatus } from "./deadline";
import type { DeadlineStatus, RsvpLoadError } from "./errors";
import type { MenuCourseRecord } from "./menu";

export interface RsvpMenuSelectionRecord {
  courseId: string;
  optionId: string;
}

export interface RsvpResponseRecord {
  id: string;
  guestId: string;
  eventId: string;
  attending: boolean;
  submittedAt: Date;
  updatedAt: Date;
  selections: RsvpMenuSelectionRecord[];
}

export interface EventWithMenuCourses extends EventRecord {
  courses: MenuCourseRecord[];
}

export interface RsvpLoadedState {
  invite: InviteRecord;
  guests: GuestRecord[];
  events: EventWithMenuCourses[];
  responses: RsvpResponseRecord[];
  deadline: DeadlineStatus;
}

export function loadRsvpStateByToken(
  prisma: PrismaClient,
  signer: InviteTokenSigner,
  clock: Clock,
  token: string,
): ResultAsync<RsvpLoadedState, RsvpLoadError> {
  return signer
    .verify(token)
    .mapErr(tokenError)
    .asyncAndThen((payload) => findInvite(prisma, payload))
    .andThen((invite) => loadInviteState(prisma, clock, invite));
}

function tokenError(error: InviteTokenError): RsvpLoadError {
  return {
    kind:
      error.kind === "malformed"
        ? "token_malformed"
        : "token_signature_mismatch",
  };
}

function findInvite(
  prisma: PrismaClient,
  { inviteId, tokenVersion }: InviteTokenPayload,
): ResultAsync<InviteRow, RsvpLoadError> {
  return ResultAsync.fromPromise(
    queryInvite(prisma, inviteId),
    unexpectedError,
  ).andThen((invite): Result<InviteRow, RsvpLoadError> => {
    if (!invite || invite.deletedAt)
      return err(notFoundError("invite", inviteId));
    if (invite.tokenVersion !== tokenVersion)
      return err({ kind: "token_version_stale" });
    return ok(invite);
  });
}

function loadInviteState(
  prisma: PrismaClient,
  clock: Clock,
  invite: InviteRow,
): ResultAsync<RsvpLoadedState, RsvpLoadError> {
  const eventIds = invite.eventAllowances.map(({ eventId }) => eventId);
  const guestIds = invite.guests.map((guest) => guest.id);
  return ResultAsync.fromPromise(
    Promise.all([
      prisma.event.findMany({
        where: { id: { in: eventIds } },
        orderBy: [{ orderIndex: "asc" }, { startsAt: "asc" }],
      }),
      queryCourses(prisma, eventIds),
      queryResponses(prisma, guestIds, eventIds),
      getRsvpDeadlineStatus(prisma, clock),
    ]),
    unexpectedError,
  ).andThen(([events, courses, responses, deadlineResult]) =>
    deadlineResult.mapErr(unexpectedError).map((deadline) => ({
      invite: toInviteRecord(invite),
      guests: invite.guests.map(toGuestRecord),
      events: events.map((event) => ({
        ...toEventRecord(event),
        courses: courses
          .filter(({ eventId }) => eventId === event.id || eventId === null)
          .map(toCourseRecord),
      })),
      responses: responses.map(toResponseRecord),
      deadline,
    })),
  );
}

function queryInvite(prisma: PrismaClient, id: string) {
  return prisma.invite.findUnique({
    where: { id },
    include: {
      guests: { where: { deletedAt: null }, orderBy: { orderIndex: "asc" } },
      eventAllowances: { select: { eventId: true } },
    },
  });
}

function queryCourses(prisma: PrismaClient, eventIds: string[]) {
  return prisma.menuCourse.findMany({
    where: { OR: [{ eventId: { in: eventIds } }, { eventId: null }] },
    orderBy: [{ orderIndex: "asc" }, { title: "asc" }],
    include: {
      options: { orderBy: [{ orderIndex: "asc" }, { label: "asc" }] },
    },
  });
}

function queryResponses(
  prisma: PrismaClient,
  guestIds: string[],
  eventIds: string[],
) {
  return prisma.rsvpResponse.findMany({
    where: {
      guestId: { in: guestIds },
      eventId: { in: eventIds },
      deletedAt: null,
    },
    include: { menuSelections: true },
  });
}

type InviteRow = NonNullable<Awaited<ReturnType<typeof queryInvite>>>;
type CourseRow = Awaited<ReturnType<typeof queryCourses>>[number];
type ResponseRow = Awaited<ReturnType<typeof queryResponses>>[number];

// Rows are copied field by field so that new database columns stay on the
// server until someone chooses to share them with guests.

function toInviteRecord(invite: InviteRow): InviteRecord {
  return {
    id: invite.id,
    tokenVersion: invite.tokenVersion,
    rsvpMode: invite.rsvpMode,
    plusOneAllowed: invite.plusOneAllowed,
    invitationSent: invite.invitationSent,
    adminNotes: invite.adminNotes,
    allergiesText: invite.allergiesText,
    songRequestText: invite.songRequestText,
    createdAt: invite.createdAt,
    updatedAt: invite.updatedAt,
  };
}

function toGuestRecord(guest: Guest): GuestRecord {
  return {
    id: guest.id,
    displayName: guest.displayName,
    isPlusOne: guest.isPlusOne,
    addedByGuest: guest.addedByGuest,
    orderIndex: guest.orderIndex,
    createdAt: guest.createdAt,
    updatedAt: guest.updatedAt,
  };
}

function toEventRecord(event: Event): EventRecord {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    locationName: event.locationName,
    locationAddress: event.locationAddress,
    locationMapUrl: event.locationMapUrl,
    descriptionMarkdown: event.descriptionMarkdown,
    orderIndex: event.orderIndex,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

function toCourseRecord(course: CourseRow): MenuCourseRecord {
  return {
    id: course.id,
    eventId: course.eventId,
    title: course.title,
    orderIndex: course.orderIndex,
    options: course.options.map((option) => ({
      id: option.id,
      courseId: option.courseId,
      label: option.label,
      description: option.description,
      orderIndex: option.orderIndex,
    })),
  };
}

function toResponseRecord(response: ResponseRow): RsvpResponseRecord {
  return {
    id: response.id,
    guestId: response.guestId,
    eventId: response.eventId,
    attending: response.attending,
    submittedAt: response.submittedAt,
    updatedAt: response.updatedAt,
    selections: response.menuSelections.map(({ courseId, optionId }) => ({
      courseId,
      optionId,
    })),
  };
}

export function getDeadlineFromState(state: RsvpLoadedState): Date | null {
  return state.deadline.deadline;
}
