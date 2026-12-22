import type { Event, Guest, PrismaClient } from "@prisma/client";
import { ResultAsync } from "neverthrow";

import { writeCsv, type CsvCell } from "@/lib/csv/serialize";
import { unexpectedError, type UnexpectedError } from "@/lib/result";

export interface RsvpExportRow {
  inviteId: string;
  rsvpMode: string;
  plusOneAllowed: boolean;
  adminNotes: string | null;
  tokenVersion: number;
  guestId: string;
  guestName: string;
  isPlusOne: boolean;
  addedByGuest: boolean;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  attendingStatus: "yes" | "no" | "no_response";
  allergiesText: string | null;
  songRequestText: string | null;
  menuSelections: string | null;
  submittedAt: Date | null;
  updatedAt: Date | null;
}

const CSV_HEADERS: readonly string[] = [
  "invite_id",
  "rsvp_mode",
  "plus_one_allowed",
  "admin_notes",
  "token_version",
  "guest_id",
  "guest_name",
  "is_plus_one",
  "added_by_guest",
  "event_id",
  "event_slug",
  "event_title",
  "attending",
  "allergies",
  "song_request",
  "menu_selections",
  "submitted_at",
  "updated_at",
];

export function buildRsvpExportRows(
  prisma: PrismaClient,
): ResultAsync<RsvpExportRow[], UnexpectedError> {
  return ResultAsync.fromPromise(
    Promise.all([
      findInvites(prisma),
      prisma.event.findMany({
        orderBy: [{ orderIndex: "asc" }, { startsAt: "asc" }],
      }),
      findResponses(prisma),
    ]),
    unexpectedError,
  ).map(([invites, events, responses]) => {
    const eventById = new Map(events.map((event) => [event.id, event]));
    const responseByGuestEvent = new Map(
      responses.map((response) => [
        responseKey(response.guestId, response.eventId),
        response,
      ]),
    );
    return invites.flatMap((invite) => {
      const invitedEvents = invite.eventAllowances
        .map((allowance) => eventById.get(allowance.eventId))
        .filter((event) => event !== undefined);
      return invite.guests.flatMap((guest) =>
        invitedEvents.map((event) => {
          const key = responseKey(guest.id, event.id);
          return exportRow(invite, guest, event, responseByGuestEvent.get(key));
        }),
      );
    });
  });
}

function findInvites(prisma: PrismaClient) {
  return prisma.invite.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "asc" },
    include: {
      guests: { where: { deletedAt: null }, orderBy: { orderIndex: "asc" } },
      eventAllowances: { select: { eventId: true } },
    },
  });
}

function findResponses(prisma: PrismaClient) {
  return prisma.rsvpResponse.findMany({
    where: { deletedAt: null },
    include: {
      menuSelections: {
        include: {
          option: {
            select: { label: true, course: { select: { title: true } } },
          },
        },
      },
    },
  });
}

type ExportInvite = Awaited<ReturnType<typeof findInvites>>[number];
type ExportResponse = Awaited<ReturnType<typeof findResponses>>[number];

function responseKey(guestId: string, eventId: string) {
  return `${guestId}::${eventId}`;
}

function exportRow(
  invite: ExportInvite,
  guest: Guest,
  event: Event,
  response: ExportResponse | undefined,
): RsvpExportRow {
  return {
    inviteId: invite.id,
    rsvpMode: invite.rsvpMode,
    plusOneAllowed: invite.plusOneAllowed,
    adminNotes: invite.adminNotes,
    tokenVersion: invite.tokenVersion,
    guestId: guest.id,
    guestName: guest.displayName,
    isPlusOne: guest.isPlusOne,
    addedByGuest: guest.addedByGuest,
    eventId: event.id,
    eventSlug: event.slug,
    eventTitle: event.title,
    attendingStatus: attendingStatus(response),
    allergiesText: invite.allergiesText,
    songRequestText: invite.songRequestText,
    menuSelections: menuSummary(response),
    submittedAt: response?.submittedAt ?? null,
    updatedAt: response?.updatedAt ?? null,
  };
}

function attendingStatus(response: ExportResponse | undefined) {
  if (!response) return "no_response";
  return response.attending ? "yes" : "no";
}

function menuSummary(response: ExportResponse | undefined) {
  const choices = response?.menuSelections.map(
    ({ option }) => `${option.course.title}: ${option.label}`,
  );
  return choices?.join(" | ") || null;
}

export function renderRsvpExportCsv(
  rows: ReadonlyArray<RsvpExportRow>,
): string {
  const body: CsvCell[][] = rows.map((row) => [
    row.inviteId,
    row.rsvpMode,
    row.plusOneAllowed,
    row.adminNotes,
    row.tokenVersion,
    row.guestId,
    row.guestName,
    row.isPlusOne,
    row.addedByGuest,
    row.eventId,
    row.eventSlug,
    row.eventTitle,
    row.attendingStatus,
    row.allergiesText,
    row.songRequestText,
    row.menuSelections,
    row.submittedAt,
    row.updatedAt,
  ]);
  return writeCsv(CSV_HEADERS, body);
}

export function exportRsvpCsv(
  prisma: PrismaClient,
): ResultAsync<string, UnexpectedError> {
  return buildRsvpExportRows(prisma).map(renderRsvpExportCsv);
}
