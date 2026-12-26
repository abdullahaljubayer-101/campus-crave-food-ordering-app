/** What every server action gives back to its form. */
export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

export const failed = (message: string): ActionResult => ({ ok: false, message });
export const done = (message?: string): ActionResult => ({ ok: true, message });

/**
 * Our own database checks raise P0001 or 42501 with a sentence written for people.
 * Anything else is logged on the server and hidden from the visitor.
 */
export function readableError(error: { code?: string; message: string }): string {
  if (error.code === "P0001") return error.message;
  if (error.code === "42501" && !/row-level|permission denied/i.test(error.message)) return error.message;
  console.error("Database error", error.code, error.message);
  return "Something went wrong. Please try again.";
}
