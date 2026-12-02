export const TRANSCRIPT_ROUTES = {
  transcripts: "/advisor/transcripts",
  verify: "/verify",
} as const;

export const DOC_CODE_REGEX =
  /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;

export const transcriptKeys = {
  all: ["transcripts"] as const,
  issued: (studentId: string) =>
    [...transcriptKeys.all, "issued", studentId] as const,
  verify: (code: string) =>
    [...transcriptKeys.all, "verify", code] as const,
};
