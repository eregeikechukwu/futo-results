"use client";

// ============================================================================
// Imports
// ============================================================================
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Copy, Download, ArrowLeft, Search } from "lucide-react";
import { Header } from "@/components/secondary/header";
import { DashboardContainer } from "@/components/secondary/common";
import ConfirmModal from "@/components/secondary/confirmationModal";
import { useAuth } from "@/contexts/AuthContext";
import { useFetchStudentsStats } from "@/lib/hooks/useAdvisorStudents";
import {
  useIssuedDocuments,
  useIssueTranscript,
} from "@/lib/hooks/useIssuedDocuments";
import { TRANSCRIPT_ROUTES } from "@/lib/constants/transcripts";
import { getVerifyUrl } from "@/lib/utils/documentCodes";
import { downloadTranscriptPdf } from "@/lib/transcript/transcriptActions";
import type { IssuedDocument } from "@/app/types/transcripts";
import styles from "./transcripts.module.scss";

// ============================================================================
// Page
// ============================================================================

export default function TranscriptsPage() {
  // --------------------------------------------------------------------------
  // Route state and transcript state
  // --------------------------------------------------------------------------
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentParam = searchParams.get("student");
  const { advisorData } = useAuth();
  const [search, setSearch] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [downloadingCode, setDownloadingCode] = useState<string | null>(null);

  // --------------------------------------------------------------------------
  // Student list
  // --------------------------------------------------------------------------
  const studentsResult = useFetchStudentsStats(
    advisorData?.advisor_assignments[0].admission_year || 0,
    advisorData?.advisor_assignments[0].departments.id || "",
    advisorData?.id || "",
  );
  const students = useMemo(
    () =>
      (studentsResult.data ?? [])
        .map((student) => ({
          ...student,
          admissionYear:
            student.admissionYear ||
            advisorData?.advisor_assignments[0].admission_year,
          department:
            student.department ||
            advisorData?.advisor_assignments[0].departments.name,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [studentsResult.data, advisorData],
  );

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return students;
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(term) ||
        student.regNumber.toLowerCase().includes(term),
    );
  }, [students, search]);

  const selectedStudent =
    students.find((student) => student.id === studentParam) ?? null;

  useEffect(() => {
    if (studentParam && !studentsResult.isPending && !selectedStudent) {
      router.replace(TRANSCRIPT_ROUTES.transcripts, { scroll: false });
    }
  }, [studentParam, selectedStudent, studentsResult.isPending, router]);

  const selectStudent = (id: string) => {
    router.replace(`${TRANSCRIPT_ROUTES.transcripts}?student=${id}`, {
      scroll: false,
    });
  };

  const clearSelection = () => {
    router.replace(TRANSCRIPT_ROUTES.transcripts, { scroll: false });
  };

  // --------------------------------------------------------------------------
  // Issued document history and transcript mutation
  // --------------------------------------------------------------------------
  const history = useIssuedDocuments(selectedStudent?.id ?? null);
  const issueTranscript = useIssueTranscript();

  // --------------------------------------------------------------------------
  // Actions
  // --------------------------------------------------------------------------
  const handleIssue = async () => {
    if (!selectedStudent || issueTranscript.isPending) return;
    try {
      const issued = await issueTranscript.mutateAsync(selectedStudent.id);
      setConfirmOpen(false);
      toast.success("Transcript issued successfully.");
      try {
        await downloadTranscriptPdf(issued);
      } catch {
        toast.error(
          "Transcript was issued, but the PDF could not be generated. Download it from the history below.",
        );
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to issue transcript.");
    }
  };

  const copyText = async (text: string, successMessage: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  };

  const handleDownload = async (document: IssuedDocument) => {
    setDownloadingCode(document.code);
    try {
      await downloadTranscriptPdf(document);
    } catch {
      toast.error("Unable to generate the PDF.");
    } finally {
      setDownloadingCode(null);
    }
  };

  // ==========================================================================
  // Render
  // ==========================================================================
  return (
    <DashboardContainer>
      {/* Page header */}
      <Header
        heading="Transcripts"
        subHeading="Generate and verify official student transcripts"
      />

      {/* Master-detail layout */}
      <div className={`${styles.layout} ${selectedStudent ? styles.hasSelection : ""}`}>
        {/* Student master panel */}
        <aside className={styles.studentPanel}>
          <label className={styles.searchLabel} htmlFor="student-search">
            Find a student
          </label>
          <div className={styles.searchWrap}>
            <Search size={17} aria-hidden="true" />
            <input
              id="student-search"
              className={styles.searchInput}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or reg number"
            />
          </div>

          <div className={styles.studentList} aria-label="Students">
            {studentsResult.isPending ? (
              <div className={styles.skeletonList}>
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className={styles.skeletonRow} />
                ))}
              </div>
            ) : studentsResult.error ? (
              <p className={styles.emptyState}>Unable to load students.</p>
            ) : students.length === 0 ? (
              <p className={styles.emptyState}>No students found.</p>
            ) : filteredStudents.length === 0 ? (
              <p className={styles.emptyState}>No matching students.</p>
            ) : (
              filteredStudents.map((student) => (
                <button
                  type="button"
                  key={student.id}
                  onClick={() => selectStudent(student.id)}
                  className={`${styles.studentRow} ${
                    selectedStudent?.id === student.id ? styles.selected : ""
                  }`}
                  aria-current={selectedStudent?.id === student.id ? "true" : undefined}
                >
                  <strong>{student.name}</strong>
                  <span>{student.regNumber}</span>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Transcript detail panel */}
        <section className={styles.detailPanel}>
          {!selectedStudent ? (
            <div className={styles.detailEmpty}>Select a student to view transcripts.</div>
          ) : (
            <>
              <button
                type="button"
                className={styles.backButton}
                onClick={clearSelection}
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <header className={styles.detailHeader}>
                <div>
                  <h2>{selectedStudent.name}</h2>
                  <p>{selectedStudent.regNumber}</p>
                  {(selectedStudent.department || selectedStudent.admissionYear) && (
                    <p className={styles.meta}>
                      {[
                        selectedStudent.department,
                        selectedStudent.admissionYear
                          ? `Admission ${selectedStudent.admissionYear}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="button-primary"
                  onClick={() => setConfirmOpen(true)}
                  disabled={issueTranscript.isPending}
                >
                  Generate transcript
                </button>
              </header>

              <h3 className={styles.historyTitle}>Issued transcripts</h3>
              {/* Issued transcript history */}
              {history.isPending ? (
                <div className={styles.historySkeleton} />
              ) : history.error ? (
                <p className={styles.emptyState}>Unable to load issued transcripts.</p>
              ) : (history.data?.length ?? 0) === 0 ? (
                <p className={styles.emptyState}>No transcripts issued yet.</p>
              ) : (
                <div className={styles.historyList}>
                  {history.data?.map((document) => (
                    <article key={document.id} className={styles.historyRow}>
                      <div>
                        <time>
                          {new Intl.DateTimeFormat("en-GB", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(document.issued_at))}
                        </time>
                        <div className={styles.codeLine}>
                          <code>{document.code}</code>
                          <button
                            type="button"
                            aria-label={`Copy code ${document.code}`}
                            onClick={() => copyText(document.code, "Copied")}
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      </div>
                      <span
                        className={`${styles.status} ${
                          document.revoked ? styles.revoked : styles.valid
                        }`}
                      >
                        {document.revoked ? "Revoked" : "Valid"}
                      </span>
                      <div className={styles.historyActions}>
                        <button
                          type="button"
                          disabled={downloadingCode === document.code}
                          onClick={() => handleDownload(document)}
                        >
                          <Download size={14} />
                          {downloadingCode === document.code
                            ? "Generating..."
                            : "Download PDF"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(getVerifyUrl(document.code), "Copied")
                          }
                        >
                          <Copy size={14} />
                          Copy verify link
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Issue confirmation modal */}
      {selectedStudent && (
        <ConfirmModal
          open={confirmOpen}
          title="Issue official transcript?"
          message={`This creates a permanent, verifiable record for ${selectedStudent.name} (${selectedStudent.regNumber}) with a unique code. Every time you issue, a new record is created.`}
          confirmLabel="Issue transcript"
          cancelLabel="Cancel"
          variant="info"
          exactMessage
          isMutating={issueTranscript.isPending}
          onConfirm={handleIssue}
          onCancel={() => {
            if (!issueTranscript.isPending) setConfirmOpen(false);
          }}
        />
      )}
    </DashboardContainer>
  );
}
