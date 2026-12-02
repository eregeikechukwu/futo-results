import { DOC_CODE_REGEX } from "@/lib/constants/transcripts";

export function normalizeDocCode(input: string): string {
  const trimmed = input.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      const lastSegment = url.pathname.split("/").filter(Boolean).pop() ?? "";
      return normalizeDocCode(lastSegment);
    } catch {
      // Fall through and normalize the pasted text.
    }
  }

  return trimmed.toUpperCase().replace(/\s/g, "").replace(/[^0-9A-F-]/g, "");
}

export function formatDocCode(input: string): string {
  const normalized = normalizeDocCode(input).replace(/-/g, "").slice(0, 12);
  return normalized.match(/.{1,4}/g)?.join("-") ?? "";
}

export function getVerifyUrl(code: string): string {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base.replace(/\/$/, "")}/verify/${formatDocCode(code)}`;
}

export function isDocCodeValid(code: string): boolean {
  return DOC_CODE_REGEX.test(normalizeDocCode(code));
}
