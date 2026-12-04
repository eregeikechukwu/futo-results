"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo, LogoWithName } from "@/components/secondary/logo";
import { useDesktopOnly } from "@/app/hooks/useDesktopOnly";
import { useVerifyDocument } from "@/lib/hooks/useIssuedDocuments";
import { TRANSCRIPT_ROUTES } from "@/lib/constants/transcripts";
import {
  formatDocCode,
  normalizeDocCode,
  isDocCodeValid,
} from "@/lib/utils/documentCodes";
import homeStyles from "@/app/styles/sass/custom/home.module.scss";
import styles from "./verify.module.scss";

interface VerifyTranscriptProps {
  code?: string;
}

export default function VerifyTranscript({ code }: VerifyTranscriptProps) {
  const router = useRouter();
  const isSmallScreen = useDesktopOnly();
  const inputRef = useRef<HTMLInputElement>(null);
  const initialCode = code ? formatDocCode(normalizeDocCode(code)) : "";
  const [input, setInput] = useState(initialCode);
  const [invalidFormat, setInvalidFormat] = useState(false);
  const queryCode = code ? formatDocCode(normalizeDocCode(code)) : null;
  const verification = useVerifyDocument(queryCode);

  useEffect(() => {
    setInput(initialCode);
  }, [initialCode]);

  useEffect(() => {
    if (!code) inputRef.current?.focus();
  }, [code]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = normalizeDocCode(input);
    if (!isDocCodeValid(normalized)) {
      setInvalidFormat(true);
      return;
    }
    setInvalidFormat(false);
    router.push(`${TRANSCRIPT_ROUTES.verify}/${formatDocCode(normalized)}`);
  };

  const verifyAnother = () => {
    setInput("");
    setInvalidFormat(false);
    router.push(TRANSCRIPT_ROUTES.verify);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <main className={styles.page}>
      <nav className={homeStyles.nav}>
        <div className={homeStyles.navInner}>
          {isSmallScreen ? (
            <Logo width={50} />
          ) : (
            <LogoWithName isLight={false} />
          )}
          <div className={homeStyles.navLinks}>
            <Link href="/#how" className={homeStyles.navLink}>
              How it works
            </Link>
            <Link href="/#about" className={homeStyles.navLink}>
              About
            </Link>
            <Link
              href={TRANSCRIPT_ROUTES.verify}
              className={homeStyles.navLink}
            >
              Verify Transcript
            </Link>
          </div>
          <Link href="/" className={homeStyles.navCta}>
            Portal home
          </Link>
        </div>
      </nav>

      <section className={styles.content}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>Document verification</p>
          <h1>Verify a transcript <span>for FUTO Students</span></h1>
          <p>
            Enter the verification code printed on the transcript, or scan its
            QR code.
          </p>
        </div>

        <div className={styles.card}>
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="verify-code">Verification code</label>
            <div className={styles.formRow}>
              <input
                ref={inputRef}
                id="verify-code"
                name="code"
                className={styles.codeInput}
                value={input}
                maxLength={14}
                autoComplete="off"
                spellCheck={false}
                placeholder="K7QM-4XD9-2BTR"
                aria-invalid={invalidFormat}
                aria-describedby={
                  invalidFormat ? "verify-code-error" : undefined
                }
                onChange={(event) =>
                  setInput(formatDocCode(normalizeDocCode(event.target.value)))
                }
              />
              <button
                type="submit"
                className={styles.verifyButton}
                disabled={verification.isFetching}
              >
                Verify
              </button>
            </div>
            {invalidFormat && (
              <p
                id="verify-code-error"
                className={styles.fieldError}
                role="alert"
              >
                Enter a valid 12-character verification code.
              </p>
            )}
          </form>

          <div className={styles.resultArea} aria-live="polite">
            {queryCode && verification.isPending && (
              <div className={styles.loadingCard}>Checking transcript…</div>
            )}
            {queryCode && verification.isError && (
              <div className={styles.errorCard}>
                <strong>Unable to verify this transcript.</strong>
                <p>
                  {verification.error instanceof Error
                    ? verification.error.message
                    : "Please check your connection and try again."}
                </p>
                <button type="button" onClick={() => verification.refetch()}>
                  Retry
                </button>
              </div>
            )}
            {queryCode &&
              verification.data &&
              verification.data.reason === "not_found" && (
                <div className={styles.warningCard}>
                  No transcript matches this code. Check the code and try again.
                </div>
              )}
            {queryCode &&
              verification.data &&
              verification.data.reason === "revoked" && (
                <div className={styles.warningCard}>
                  This transcript has been revoked. Do not accept it.
                </div>
              )}
            {queryCode && verification.data && verification.data.valid && (
              <div className={styles.successCard}>
                <span className={styles.validBadge}>Valid transcript</span>
                <dl>
                  <div>
                    <dt>Name</dt>
                    <dd>{verification.data.name}</dd>
                  </div>
                  <div>
                    <dt>Reg. No.</dt>
                    <dd>{verification.data.reg_number}</dd>
                  </div>
                  <div>
                    <dt>Department</dt>
                    <dd>{verification.data.department}</dd>
                  </div>
                  <div>
                    <dt>Admission year</dt>
                    <dd>{verification.data.admission_year}</dd>
                  </div>
                  <div>
                    <dt>Date issued</dt>
                    <dd>
                      {new Intl.DateTimeFormat("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(verification.data.issued_at))}
                    </dd>
                  </div>
                  <div>
                    <dt>CGPA</dt>
                    <dd>{verification.data.cgpa}</dd>
                  </div>
                  <div>
                    <dt>Total units</dt>
                    <dd>{verification.data.total_units}</dd>
                  </div>
                </dl>
                <p className={styles.compareNote}>
                  Compare these details, including the CGPA and total units,
                  with the printed transcript. If anything differs, treat the
                  document as invalid.
                </p>
              </div>
            )}
          </div>

          {(queryCode || invalidFormat) && (
            <button
              type="button"
              className={styles.anotherButton}
              onClick={verifyAnother}
            >
              Verify another
            </button>
          )}
        </div>
      </section>

      <footer className={homeStyles.footer}>
        <div className={homeStyles.footerTop}>
          <div>
            <LogoWithName isLight />
            <p className={homeStyles.footerSub}>
              Mechatronics Engineering · Federal University of Technology,
              Owerri
            </p>
          </div>
          <div className={homeStyles.footerNav}>
            <Link href="/#how" className={homeStyles.footerLink}>
              How it works
            </Link>
            <Link href="/#about" className={homeStyles.footerLink}>
              About
            </Link>
            <Link
              href={TRANSCRIPT_ROUTES.verify}
              className={homeStyles.footerLink}
            >
              Verify Transcript
            </Link>
          </div>
        </div>
        <div className={homeStyles.footerCopy}>
          © {new Date().getFullYear()} FUTO Student Results Portal. All rights
          reserved.
        </div>
      </footer>
    </main>
  );
}
