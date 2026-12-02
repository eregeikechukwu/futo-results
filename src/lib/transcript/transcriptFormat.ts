/**
 * Small, pure helper functions that turn raw snapshot data into the text printed on the transcript.
 * No React in here, so they are easy to read, change and test.
 */
import type { Letterhead, TranscriptTerm } from "./transcriptTypes";
import {
  LETTERHEAD_FALLBACK,
  SEMESTER_LABELS,
  SEMESTER_ORDER,
  YEAR_WORDS,
} from "./transcriptConfig";

/**
 * Combine the database letterhead with the hardcoded fallback, field by field.
 * A database value only wins if it is a non-empty string; null/empty values keep the fallback.
 */
export function mergeLetterhead(fromDb?: Letterhead | null): Required<Letterhead> {
  const merged: Record<string, string> = { ...LETTERHEAD_FALLBACK };
  for (const [key, value] of Object.entries(fromDb ?? {})) {
    if (typeof value === "string" && value.trim() !== "") merged[key] = value;
  }
  return merged as unknown as Required<Letterhead>;
}

/** "2026-06-05T10:00:00+01:00" -> "June 5, 2026" (always in Nigerian time so the day never shifts) */
export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

/** 4.375 -> "4.38". Returns a dash when there is no value. */
export function formatGpa(value: number | null | undefined): string {
  return typeof value === "number" ? value.toFixed(2) : "—";
}

/** "EREGE NELSON IKECHUKWU" -> "Erege Nelson Ikechukwu" */
export function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b\p{L}/gu, (letter) => letter.toUpperCase()); //New js method to convert stuff to title case
}

/** Database semester name -> printed name. "First" -> "HARMATTAN", "Rain" -> "RAIN". */
export function semesterLabel(raw: string): string {
  const key = raw.trim().toLowerCase().replace(/\s*semester$/, "");
  return SEMESTER_LABELS[key] ?? key.toUpperCase();
}

/**
 * Which year of study a session is, based on the admission year.
 * Session "2023/2024" + admission year 2023 -> "Year One". Returns "" if it cannot be worked out.
 */
export function levelText(session: string, admissionYear: number): string {
  const startYear = parseInt(session.slice(0, 4), 10);
  const yearNumber = startYear - admissionYear + 1;
  if (Number.isNaN(yearNumber) || yearNumber < 1) return "";
  return `Year ${YEAR_WORDS[yearNumber - 1] ?? yearNumber}`;
}

/** Sort terms oldest session first, Harmattan before Rain. Returns a new array. */
export function sortTerms(terms: TranscriptTerm[]): TranscriptTerm[] {
  const rank = (t: TranscriptTerm) => SEMESTER_ORDER[semesterLabel(t.semester)] ?? 99;
  return [...terms].sort(
    (a, b) => a.session.localeCompare(b.session) || rank(a) - rank(b),
  );
}

/**
 * The session range used in the opening sentence, in normal capitalisation:
 *   one session:  "2023/2024 (Year One) Academic Session"
 *   several:      "2023/2024 (Year One) to 2025/2026 (Year Three) Academic Sessions"
 * Call .toUpperCase() on the result for the heading version.
 */
export function sessionRangeText(terms: TranscriptTerm[], admissionYear: number): string {
  const sessions = [...new Set(sortTerms(terms).map((t) => t.session))];
  const describe = (session: string) => {
    const level = levelText(session, admissionYear);
    return level ? `${session} (${level})` : session;
  };
  if (sessions.length === 1) return `${describe(sessions[0])} Academic Session`;
  return `${describe(sessions[0])} to ${describe(sessions[sessions.length - 1])} Academic Sessions`;
}

/** Heading above each table, e.g. "YEAR ONE: HARMATTAN SEMESTER" */
export function semesterHeading(term: TranscriptTerm, admissionYear: number): string {
  const level = levelText(term.session, admissionYear);
  const semester = `${semesterLabel(term.semester)} SEMESTER`;
  return (level ? `${level}: ${semester}` : semester).toUpperCase();
}
