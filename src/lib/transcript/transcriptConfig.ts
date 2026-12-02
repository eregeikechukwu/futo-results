/**
 * Everything you are likely to want to EDIT lives in this file:
 * colors, wording, the hardcoded school/department details, and the logo path.
 *
 * HOW THE "HARDCODED NOW, DATABASE LATER" PLAN WORKS
 * The PDF always reads its letterhead from `snapshot.letterhead` (which comes from the database).
 * Any field the database does not provide falls back to LETTERHEAD_FALLBACK below.
 * So today (no database row yet) every field comes from here, and once the
 * `department_letterhead` table is filled in, the database values win automatically.
 * No PDF code has to change.
 */
import type { Letterhead } from "./transcriptTypes";

/** Colors used across the page. Change a color here and it changes everywhere. */
export const THEME = {
  green: "#1B8F3A", // university name, department line, rules
  greenTint: "#E8F3EB", // table header background
  accent: "#D2491F", // the small orange labels: "VICE CHANCELLOR:", "Phone:", ...
  link: "#1155CC", // e-mail address
  text: "#111111",
  muted: "#666666",
  border: "#4A4A4A", // table grid lines
  zebra: "#F7F9F7", // very light stripe on alternate table rows
} as const;

/** Name shown in the page footer: "(c) 2026 FUTO Student Results Portal. All rights reserved." */
export const APP_NAME = "FUTO Student Results Portal";

/** The grade scale is out of this number (A = 5). Printed as "Final CGPA = 4.36 / 5.00". */
export const MAX_GRADE_POINT = 5;

/**
 * Where the logo file is served from. Put the file at  public/images/futo-logo.jpg
 * (Next.js serves everything inside /public from the site root).
 */
export const LOGO_SRC = "/images/futo-logo.jpg";

/** The public verification page. The QR code on the transcript points to  <site>/verify/<code> */
export const VERIFY_PATH = "/verify";

/**
 * Build the verification link for a code.
 * (If your project already has a shared `getVerifyUrl`, delete this and import that one instead.)
 */
export function getVerifyUrl(code: string, baseUrl?: string): string {
  const base =
    baseUrl ??
    process.env.NEXT_PUBLIC_SITE_URL ?? // use your existing site-URL env variable if you have one
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base.replace(/\/$/, "")}${VERIFY_PATH}/${code}`;
}

/**
 * HARDCODED letterhead (used for any field the database does not provide).
 * Edit freely. Keys match the columns of the `department_letterhead` table.
 */
export const LETTERHEAD_FALLBACK: Required<Letterhead> = {
  university_name: "FEDERAL UNIVERSITY OF TECHNOLOGY OWERRI",
  school_name: "SCHOOL OF ELECTRICAL SYSTEMS ENGINEERING TECHNOLOGY",
  address: "P.M.B 1526, Owerri, Imo State, Nigeria",
  phone: "07035548867",
  email: "chukwunenye.okoronkwo@futo.edu.ng",
  vice_chancellor_name: "Professor (Mrs) Nnenna N. Oti, JP, RSS",
  vice_chancellor_credentials:
    "B.Agric, M.Sc (Nig); PGD (Belgium); Ph.D (FUTO) FSSN, MASN, MIUSS, MSSA, MCSSA, MASA",
  hod_name: "Engr. Prof. C.A. Okoronkwo",
  hod_credentials: "B.Eng (Minna), M.Eng, Ph.D (FUTO)",
  hod_title: "HOD, MCE",
};

/**
 * How the semester names stored in the database are printed.
 * Keys are lower-case. Add a line here if your academic_terms.semester uses other words.
 */
export const SEMESTER_LABELS: Record<string, string> = {
  first: "HARMATTAN",
  harmattan: "HARMATTAN",
  second: "RAIN",
  rain: "RAIN",
};

/** Order semesters are printed in within a session (lower number prints first). */
export const SEMESTER_ORDER: Record<string, number> = {
  HARMATTAN: 0,
  RAIN: 1,
};

/** "Year One", "Year Two", ... used in headings. Index 0 = first year. */
export const YEAR_WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven"];
