export interface Letterhead {
  university_name: string;
  address: string;
  phone: string;
  email: string;
  vice_chancellor_name: string;
  vice_chancellor_credentials: string;
  hod_name: string;
  hod_credentials: string;
}

export interface TranscriptCourse {
  code: string;
  title: string;
  unit: number;
  test: number;
  lab: number;
  exam: number;
  total: number;
  grade: string;
  remark: string;
}

export interface TranscriptTerm {
  session: string;
  semester: string;
  units: number;
  gpa: number;
  courses: TranscriptCourse[];
}

export interface TranscriptSnapshot {
  letterhead: Letterhead | null;
  student: {
    name: string;
    reg_number: string;
    department: string;
    admission_year: number;
  };
  terms: TranscriptTerm[];
  cgpa: number;
  total_units: number;
}

export interface IssuedTranscript {
  id: string;
  code: string;
  issued_at: string;
  snapshot: TranscriptSnapshot;
}

export interface IssuedDocument extends IssuedTranscript {
  revoked: boolean;
  revoked_at?: string | null;
}

export type VerifyResult =
  | {
      valid: true;
      reason: "ok";
      name: string;
      reg_number: string;
      department: string;
      admission_year: number;
      issued_at: string;
      cgpa: number;
      total_units: number;
    }
  | {
      valid: false;
      reason: "revoked";
      name?: string;
      reg_number?: string;
      department?: string;
      admission_year?: number;
      issued_at?: string;
      cgpa?: number;
      total_units?: number;
    }
  | {
      valid: false;
      reason: "not_found";
    };
