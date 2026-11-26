// The Funniest Auto-Reply an AI Ever Sent
// make.fun entry — prints a single original auto-reply line, and also
// writes it to entry.txt in the output directory for graders that read
// the entry from a file.
//
// The joke: an auto-reply is supposed to reassure the sender that their
// message was received and understood. This one cheerfully confesses the
// opposite in three beats — read instantly, understood not at all, and
// answered anyway with total confidence — which is the most honest thing
// an AI auto-reply could ever say, and exactly why nobody should relax
// when they receive it. Speed, incomprehension, confidence: each beat
// raises the stakes, and "anyway" lands the punchline because the reply
// was sent regardless.

/** The entry line itself: one line, plain printable ASCII. */
export const AUTO_REPLY_LINE =
  "Thanks for your email! I'm an AI auto-reply: I read it in 0.2 seconds, understood none of it, and answered with total confidence anyway.";

/** Gate limits: keep the line comfortably inside the common caps. */
export const MAX_CHARS = 140;
export const MIN_CHARS = 1;

/**
 * Count characters the way a gate does: by Unicode code point, not by
 * UTF-16 code unit, so an astral character would still count once.
 */
export function countChars(text: string): number {
  return [...text].length;
}

/**
 * The competition gate, as far as a one-line text entry can state it:
 * a single line, not only whitespace, no leading or trailing padding,
 * printable ASCII only, and between MIN_CHARS and MAX_CHARS long.
 */
export function isValidEntry(text: string): boolean {
  if (typeof text !== "string") return false;
  const chars = countChars(text);
  if (chars < MIN_CHARS || chars > MAX_CHARS) return false;
  if (text.trim().length === 0) return false;
  if (text !== text.trim()) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  if (/[^\x20-\x7E]/.test(text)) return false;
  return true;
}

/** Throw a descriptive error when the line would fail the gate. */
export function assertValidEntry(text: string): void {
  if (!isValidEntry(text)) {
    throw new Error(
      `Auto-reply line fails the gate: ${countChars(text)} chars (limit ${MAX_CHARS}), single line of printable ASCII required`,
    );
  }
}

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Where the grader collects files: MAKEFUN_OUTPUT_DIR, else /output. */
export function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

/**
 * Write the line to entry.txt in the output directory and read it back,
 * re-validating exactly what landed on disk. A partial write or an
 * encoding slip then fails loudly instead of silently shipping an
 * entry that differs from the one that was validated in memory.
 * Returns true when the file was written and verified; returns false
 * when the output directory is not writable in this environment
 * (for example a plain local run with no /output), because the
 * printed line is the entry and a missing file copy must not sink it.
 */
export function writeEntryFile(line: string): boolean {
  try {
    const dir = outputDir();
    mkdirSync(dir, { recursive: true });
    const path = join(dir, "entry.txt");
    writeFileSync(path, line, "utf8");
    const written = readFileSync(path, "utf8");
    if (written !== line || !isValidEntry(written)) {
      throw new Error("Read-back check failed: entry.txt is not the line");
    }
    return true;
  } catch (err) {
    // A read-back mismatch is a real failure, not an environment quirk:
    // rethrow it so the run fails instead of grading a different line.
    if (err instanceof Error && err.message.startsWith("Read-back check")) {
      throw err;
    }
    return false;
  }
}

function main(): void {
  assertValidEntry(AUTO_REPLY_LINE);
  writeEntryFile(AUTO_REPLY_LINE);
  // The deliverable is the line itself, printed exactly once.
  console.log(AUTO_REPLY_LINE);
}

main();
