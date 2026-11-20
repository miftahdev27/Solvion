/** Badge colour variants shared by server and client components. */
export type Tone = "gray" | "green" | "amber" | "red";

/**
 * Pure helper: maps a content status to a badge tone.
 * Intentionally framework-neutral so it can be imported from both
 * Server Components and Client Components.
 */
export const statusTone = (s: string): Tone =>
  s === "published" ? "green" : s === "archived" ? "red" : "amber";
