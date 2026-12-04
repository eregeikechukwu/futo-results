/**
 * Types for the course results PDF.
 * If your real types differ, correct them HERE first, then fix any red squiggles in the other files.
 */

/** Department details (the third parameter). */
export type DepartmentData = {
  /** Full name, printed top-left of the info bar. e.g. "Mechatronics Engineering" */
  name: string;
  /** Short code printed in the PROGRAM column for every row. e.g. "MCE" */
  code: string;
};
