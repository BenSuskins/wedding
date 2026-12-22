import type { RsvpActionState } from "./rsvp-action-state";

/** What came of the last save, in words. */
export function RsvpActionMessage({ state }: { state: RsvpActionState }) {
  if (state.error) return <span className="text-red-700">{state.error}</span>;
  if (!state.notice) return null;
  return (
    <span className="text-[color:var(--color-muted)]">{state.notice}</span>
  );
}
