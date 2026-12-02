/**
 * The two functions the rest of the app calls. Nothing else needs to know how the PDF is made.
 *
 *   generateTranscriptPdf(issued)  -> the PDF as a Blob
 *   downloadTranscriptPdf(issued)  -> builds the PDF and downloads it in the browser
 *
 * `issued` is exactly what the database function issue_transcript() returns, or a row from
 * the issued_documents history (same shape). Client-side only: call these from a button
 * click handler inside a 'use client' component.
 */
import type { DocumentProps } from "@react-pdf/renderer";
import { pdf } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import QRCode from "qrcode";
// import { TranscriptPdf } from "./TranscriptPdf";
import { LOGO_SRC, getVerifyUrl } from "./transcriptConfig";
import type { IssuedTranscript } from "./transcriptTypes";
import { TranscriptPdf } from "./TranscriptPdf";

export interface BuildOptions {
  /** Override where the logo is loaded from (defaults to LOGO_SRC in transcriptConfig.ts) */
  logoSrc?: string;
  /** Override the site address used for the QR link (defaults to your site URL) */
  baseUrl?: string;
}

/** Make the QR code and assemble the PDF document (not rendered yet). */
export async function buildTranscriptDocument(
  issued: IssuedTranscript,
  options: BuildOptions = {},
): Promise<ReactElement<DocumentProps>> {
  const verifyUrl = getVerifyUrl(issued.code, options.baseUrl);
  // The QR code is created as a small PNG image (a "data URL") that the PDF can embed
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 300,
  });

  return (
    <TranscriptPdf
      issued={issued}
      qrDataUrl={qrDataUrl}
      verifyUrl={verifyUrl}
      logoSrc={options.logoSrc ?? LOGO_SRC}
    />
  ) as ReactElement<DocumentProps>;
}

/** Build the PDF and return it as a Blob. */
export async function generateTranscriptPdf(
  issued: IssuedTranscript,
): Promise<Blob> {
  const document = await buildTranscriptDocument(issued);
  return pdf(document).toBlob();
}

/** Build the PDF and download it, named transcript-<reg number>.pdf */
export async function downloadTranscriptPdf(
  issued: IssuedTranscript,
): Promise<void> {
  const blob = await generateTranscriptPdf(issued);
  saveBlob(blob, `transcript-${issued.snapshot.student.reg_number}.pdf`);
}

/**
 * TEST HELPER: download a PDF made from the built-in sample data, without issuing anything.
 * Handy for checking the layout (wire it to a temporary button, then remove it).
 */
export async function downloadSampleTranscriptPdf(): Promise<void> {
  const { SAMPLE_ISSUED } = await import("./sampleTranscript");
  await downloadTranscriptPdf(SAMPLE_ISSUED);
}

/** Browser download. If your project already has a shared download helper, use that instead. */
function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
