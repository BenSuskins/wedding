import type { AuditActorKind, PrismaClient, Prisma } from "@prisma/client";
import { errAsync, ResultAsync } from "neverthrow";
import { z } from "zod";

import type { Clock } from "@/lib/clock";
import { notFoundError } from "@/lib/content/errors";
import { parseWithSchema, unexpectedError } from "@/lib/result";

import { computeDeadlineStatus } from "./deadline";
import type { RsvpSubmitError } from "./errors";

export interface MenuSelectionInput {
  courseId: string;
  optionId: string;
}

export interface RsvpSubmitActor {
  kind: AuditActorKind;
  ref: string;
}

export interface RsvpSubmitInput {
  inviteId: string;
  guestId: string;
  eventId: string;
  attending: boolean;
  menuSelections: MenuSelectionInput[];
  actor: RsvpSubmitActor;
}

export interface RsvpSubmitResult {
  responseId: string;
  action: "create_rsvp" | "update_rsvp";
  attending: boolean;
  submittedAt: Date;
  updatedAt: Date;
}

const menuSelectionSchema = z.object({
  courseId: z.string().trim().min(1),
  optionId: z.string().trim().min(1),
});

const submitSchema = z.object({
  inviteId: z.string().trim().min(1),
  guestId: z.string().trim().min(1),
  eventId: z.string().trim().min(1),
  attending: z.boolean(),
  menuSelections: z.array(menuSelectionSchema).default([]),
  actor: z.object({
    kind: z.enum(["guest_token", "admin"]),
    ref: z.string().trim().min(1),
  }),
});

export function submitRsvp(
  prisma: PrismaClient,
  clock: Clock,
  input: RsvpSubmitInput,
  rsvpDeadline: Date | null,
): ResultAsync<RsvpSubmitResult, RsvpSubmitError> {
  return parseWithSchema(submitSchema, input).asyncAndThen((data) => {
    const deadlineStatus = computeDeadlineStatus(rsvpDeadline, clock.now());
    if (deadlineStatus.kind === "locked") {
      return errAsync<RsvpSubmitResult, RsvpSubmitError>({
        kind: "deadline_passed",
        deadline: deadlineStatus.deadline,
      });
    }

    return ResultAsync.fromPromise(runSubmission(prisma, data), (cause) => {
      if (cause instanceof SubmissionError) return cause.error;
      return unexpectedError(cause);
    });
  });
}

type ParsedSubmit = z.output<typeof submitSchema>;

async function runSubmission(
  prisma: PrismaClient,
  data: ParsedSubmit,
): Promise<RsvpSubmitResult> {
  await checkInvite(prisma, data);
  checkOneOptionPerCourse(data);
  if (data.attending) await checkMenuOptions(prisma, data);
  return prisma.$transaction((tx) => saveSubmission(tx, data));
}

async function checkInvite(prisma: PrismaClient, data: ParsedSubmit) {
  const invite = await prisma.invite.findUnique({
    where: { id: data.inviteId },
    include: {
      guests: { where: { deletedAt: null }, select: { id: true } },
      eventAllowances: { select: { eventId: true } },
    },
  });
  if (!invite)
    throw new SubmissionError(notFoundError("invite", data.inviteId));
  if (!invite.guests.some((guest) => guest.id === data.guestId))
    throw new SubmissionError({ kind: "guest_not_in_invite" });
  if (!invite.eventAllowances.some(({ eventId }) => eventId === data.eventId))
    throw new SubmissionError({ kind: "event_not_allowed" });
}

function checkOneOptionPerCourse({ menuSelections }: ParsedSubmit) {
  const seen = new Set<string>();
  for (const { courseId } of menuSelections) {
    if (seen.has(courseId))
      throw new SubmissionError({
        kind: "duplicate_course_selection",
        courseId,
      });
    seen.add(courseId);
  }
}

async function checkMenuOptions(prisma: PrismaClient, data: ParsedSubmit) {
  if (data.menuSelections.length === 0) return;
  const options = await prisma.menuOption.findMany({
    where: { id: { in: data.menuSelections.map(({ optionId }) => optionId) } },
    include: { course: { select: { id: true, eventId: true } } },
  });
  const optionsById = new Map(options.map((option) => [option.id, option]));
  for (const { courseId, optionId } of data.menuSelections) {
    const course = optionsById.get(optionId)?.course;
    const isOffered =
      course?.id === courseId &&
      (course.eventId === null || course.eventId === data.eventId);
    if (!isOffered)
      throw new SubmissionError({
        kind: "invalid_menu_option",
        courseId,
        optionId,
      });
  }
}

async function saveSubmission(
  tx: Prisma.TransactionClient,
  data: ParsedSubmit,
): Promise<RsvpSubmitResult> {
  const { guestId, eventId, attending } = data;
  const menuSelections = data.menuSelections.map(({ courseId, optionId }) => ({
    courseId,
    optionId,
  }));
  const where = { guestId_eventId: { guestId, eventId } };
  const existing = await tx.rsvpResponse.findUnique({
    where,
    select: { id: true },
  });
  const action = existing ? "update_rsvp" : "create_rsvp";
  const response = await tx.rsvpResponse.upsert({
    where,
    create: { guestId, eventId, attending },
    update: { attending, deletedAt: null },
  });

  const responseId = response.id;
  await tx.rsvpMenuSelection.deleteMany({ where: { responseId } });
  if (attending && menuSelections.length > 0)
    await tx.rsvpMenuSelection.createMany({
      data: menuSelections.map((selection) => ({ responseId, ...selection })),
    });
  await tx.rsvpAuditLog.create({
    data: {
      inviteId: data.inviteId,
      guestId,
      eventId,
      action,
      payloadJson: { attending, menuSelections },
      actorKind: data.actor.kind,
      actorRef: data.actor.ref,
    },
  });

  return {
    responseId,
    action,
    attending: response.attending,
    submittedAt: response.submittedAt,
    updatedAt: response.updatedAt,
  };
}

class SubmissionError extends Error {
  override readonly name = "SubmissionError";
  constructor(readonly error: RsvpSubmitError) {
    super("rsvp submission failed");
  }
}
