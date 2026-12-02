/**
 * Types for the transcript PDF.
 *
 * These mirror the JSON that the database function `issue_transcript()` stores in
 * `issued_documents.snapshot` and returns to the browser.
 *
 * NOTE: if your project already has a shared transcript types file (for example one created
 * for the Transcripts page), delete this file and change the `import type ... from "./transcriptTypes"`
 * lines in the other files of this folder to point at that file instead. Keep ONE copy of these types.
 */

/** The school / department details printed at the top of the page. Every field is optional,
 *  because anything missing falls back to LETTERHEAD_FALLBACK in transcriptConfig.ts. */
export interface Letterhead {
  university_name?: string;
  school_name?: string;
  address?: string;
  phone?: string;
  email?: string;
  vice_chancellor_name?: string;
  vice_chancellor_credentials?: string;
  hod_name?: string;
  hod_credentials?: string;
  /** Printed under the signature line, e.g. "HOD, MCE" */
  hod_title?: string;
}

export interface TranscriptCourse {
  code: string;
  title: string | null;
  unit: number;
  grade: string | null;
  // The scores below are stored in the snapshot but are NOT printed on the transcript.
  test?: number | null;
  lab?: number | null;
  exam?: number | null;
  total?: number | null;
  remark?: string | null;
}

/** One semester: its courses, total units and GPA. */
export interface TranscriptTerm {
  session: string; // e.g. "2023/2024"
  semester: string; // e.g. "Harmattan" or "First"
  courses: TranscriptCourse[];
  units: number;
  gpa: number | null;
}

export interface TranscriptSnapshot {
  /** null/missing = use the hardcoded LETTERHEAD_FALLBACK */
  letterhead?: Letterhead | null;
  student: {
    name: string;
    reg_number: string;
    department: string;
    admission_year: number;
  };
  terms: TranscriptTerm[];
  cgpa: number | null;
  total_units: number;
  /** Sum of (unit x grade point). Optional so older snapshots without it still print. */
  total_points?: number;
}

/** What `issue_transcript()` returns, and what the PDF is built from. */
export interface IssuedTranscript {
  id: string;
  code: string; // verification code, e.g. "K7QM-4XD9-2BTR"
  issued_at: string; // ISO timestamp
  snapshot: TranscriptSnapshot;
}
