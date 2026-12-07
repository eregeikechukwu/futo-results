/**
 * The transcript PDF layout.
 *
 * Page structure, top to bottom:
 *   1. Letterhead   - logo, university / school / department, VC + HOD, address, contact
 *   2. Reference row - "Your Ref", "Our Ref" (the verification code), "Date"
 *   3. Opening text  - "CERTIFIED COPY OF RESULTS FOR ..."
 *   4. One block per semester - heading, table, GPA        (never split across two pages)
 *   5. Summary       - total points, total units, final CGPA
 *   6. Signature line (HOD) + verification QR code
 *   Footer on EVERY page - copyright, student + code, "Page X of Y"
 *
 * To change how it LOOKS: edit the `styles` object at the bottom of this file.
 * To change colors, wording or the hardcoded school details: edit transcriptConfig.ts.
 * The data comes in through the `issued` prop; nothing in here talks to the database.
 */
import {
  Document,
  Font,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import type { IssuedTranscript, TranscriptTerm } from "./transcriptTypes";
import { APP_NAME, MAX_GRADE_POINT, THEME } from "./transcriptConfig";
import {
  formatGpa,
  formatLongDate,
  mergeLetterhead,
  semesterHeading,
  sessionRangeText,
  sortTerms,
  toTitleCase,
} from "./transcriptFormat";

// By default the PDF library splits long words with a hyphen ("DE-SIGN"). On an official document
// we never want that, so words are only ever wrapped at spaces.
Font.registerHyphenationCallback((word) => [word]);

/* ------------------------------------------------------------------------------------------
 * TABLE COLUMNS
 * Widths are percentages and must add up to 100. To add/remove/reorder a column, edit this
 * list AND the matching line in `cellText` below.
 * ---------------------------------------------------------------------------------------- */
const COLUMNS = [
  { key: "sn", label: "S/N", width: 8, align: "center" },
  { key: "code", label: "COURSE CODE", width: 17, align: "center" },
  { key: "title", label: "COURSE TITLE", width: 51, align: "left" },
  { key: "grade", label: "GRADE", width: 12, align: "center" },
  { key: "unit", label: "UNIT", width: 12, align: "center" },
] as const;

type ColumnKey = (typeof COLUMNS)[number]["key"];

/** What goes in each cell. `index` is the row number (0-based) - S/N is just that number + 1. */
function cellText(
  key: ColumnKey,
  course: TranscriptTerm["courses"][number],
  index: number,
): string {
  switch (key) {
    case "sn":
      return String(index + 1);
    case "code":
      return course.code;
    case "title":
      return course.title?.trim() || "—";
    case "grade":
      return course.grade ?? "—";
    case "unit":
      return String(course.unit);
  }
}

/* ------------------------------------------------------------------------------------------
 * SMALL PIECES
 * ---------------------------------------------------------------------------------------- */

/** One semester: heading, table with TOTAL row, and the GPA line. */
function SemesterBlock({
  term,
  admissionYear,
}: {
  term: TranscriptTerm;
  admissionYear: number;
}) {
  // Everything except the last column is merged into one wide cell for the TOTAL label
  const totalLabelWidth = COLUMNS.slice(0, -1).reduce(
    (sum, c) => sum + c.width,
    0,
  );
  const lastColumn = COLUMNS[COLUMNS.length - 1];

  return (
    // wrap={false}: keep the whole semester together; if it does not fit, it moves to the next page
    <View style={styles.semester} wrap={false}>
      <View style={styles.semesterHeadingRow}>
        <Text style={styles.semesterHeading}>
          {semesterHeading(term, admissionYear)}
        </Text>
        <Text style={styles.semesterSession}>{term.session} session</Text>
      </View>

      <View style={styles.table}>
        {/* Header row */}
        <View style={[styles.row, styles.headerRow]}>
          {COLUMNS.map((col) => (
            <Text
              key={col.key}
              style={[
                styles.cell,
                styles.headerCell,
                { width: `${col.width}%`, textAlign: col.align },
              ]}
            >
              {col.label}
            </Text>
          ))}
        </View>

        {/* Course rows (alternate rows get a light stripe) */}
        {term.courses.map((course, index) => (
          <View
            key={`${course.code}-${index}`}
            style={[styles.row, index % 2 === 1 ? styles.zebraRow : {}]}
            wrap={false}
          >
            {COLUMNS.map((col) => (
              <Text
                key={col.key}
                style={[
                  styles.cell,
                  { width: `${col.width}%`, textAlign: col.align },
                ]}
              >
                {cellText(col.key, course, index)}
              </Text>
            ))}
          </View>
        ))}

        {/* TOTAL row */}
        <View style={[styles.row, styles.totalRow]}>
          <Text
            style={[
              styles.cell,
              styles.totalLabel,
              { width: `${totalLabelWidth}%` },
            ]}
          >
            TOTAL
          </Text>
          <Text
            style={[
              styles.cell,
              {
                width: `${lastColumn.width}%`,
                textAlign: "center",
                fontFamily: "Times-Bold",
              },
            ]}
          >
            {term.units}
          </Text>
        </View>
      </View>

      <Text style={styles.gpa}>GPA = {formatGpa(term.gpa)}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------
 * THE DOCUMENT
 * ---------------------------------------------------------------------------------------- */
export interface TranscriptPdfProps {
  issued: IssuedTranscript;
  /** The QR code as an image data-URL (made in transcriptPdf.tsx) */
  qrDataUrl: string;
  /** The link the QR code points to (printed under the QR code) */
  verifyUrl: string;
  /** Where the logo image is loaded from */
  logoSrc: string;
}

export function TranscriptPdf({
  issued,
  qrDataUrl,
  verifyUrl,
  logoSrc,
}: TranscriptPdfProps) {
  const { snapshot, code, issued_at } = issued;

  console.log(snapshot, "snapshot");
  const student = snapshot.student;
  const lh = mergeLetterhead(snapshot.letterhead); // database values, with hardcoded fallback
  const terms = sortTerms(snapshot.terms);

  const range = sessionRangeText(terms, student.admission_year);
  const regText = `(REG. ${student.reg_number})`;

  return (
    <Document
      title={`Transcript - ${student.reg_number}`}
      author={APP_NAME}
      subject="Certified copy of results"
    >
      <Page size="A4" style={styles.page}>
        {/* ============================ 1. LETTERHEAD ============================ */}
        <View style={styles.letterheadTop}>
          <Image src={logoSrc} style={styles.logo} />
          <View style={styles.letterheadTitles}>
            <Text style={styles.universityName}>{lh.university_name}</Text>
            <Text style={styles.schoolName}>{lh.school_name}</Text>
            <Text style={styles.departmentName}>
              DEPARTMENT OF {student.department.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.letterheadDetails}>
          {/* Left column: VC and HOD */}
          <View style={styles.detailsLeft}>
            <Text style={styles.detailLine}>
              <Text style={styles.label}>VICE CHANCELLOR: </Text>
              <Text style={styles.strong}>{lh.vice_chancellor_name}</Text>
            </Text>
            <Text style={styles.credentials}>
              {lh.vice_chancellor_credentials}
            </Text>

            <Text style={[styles.detailLine, { marginTop: 5 }]}>
              <Text style={styles.label}>HEAD OF DEPARTMENT: </Text>
              <Text style={styles.strong}>{lh.hod_name}</Text>
            </Text>
            <Text style={styles.credentials}>{lh.hod_credentials}</Text>
          </View>

          {/* Right column: address and contact */}
          <View style={styles.detailsRight}>
            <Text style={styles.strong}>{lh.address}</Text>
            <Text style={styles.contactLine}>
              <Text style={styles.label}>Phone: </Text>
              <Text style={styles.strong}>{lh.phone}</Text>
            </Text>
            <Text style={styles.contactLine}>
              <Text style={styles.label}>E-mail: </Text>
              <Text style={styles.email}>{lh.email}</Text>
            </Text>
          </View>
        </View>

        {/* ============================ 2. REFERENCE ROW ============================ */}
        <View style={styles.refRow}>
          <Text style={styles.refText}>
            Your Ref: ..............................
          </Text>
          <Text style={styles.refText}>Our Ref: {code}</Text>
          <Text style={styles.refText}>Date: {formatLongDate(issued_at)}</Text>
        </View>
        <View style={styles.rule} />

        {/* ============================ 3. OPENING TEXT ============================ */}
        <Text style={styles.certifiedTitle}>
          CERTIFIED COPY OF RESULTS FOR {range.toUpperCase()},{" "}
          {student.name.toUpperCase()} {regText}.
        </Text>
        <Text style={styles.intro}>
          Please find below, certified copies of results for {range},{" "}
          {toTitleCase(student.name)} {regText}.
        </Text>

        {/* ============================ 4. SEMESTER TABLES ============================ */}
        {terms.map((term) => (
          <SemesterBlock
            key={`${term.session}-${term.semester}`}
            term={term}
            admissionYear={student.admission_year}
          />
        ))}

        {/* ============================ 5 + 6. SUMMARY, SIGNATURE, QR ============================ */}
        <View style={styles.closing} wrap={false}>
          {/* Row 1: totals on the left, verification QR code on the right */}
          <View style={styles.closingTop}>
            <View style={styles.summaryBox}>
              {typeof snapshot.total_points === "number" && (
                <Text style={styles.summaryLine}>
                  Total points = {snapshot.total_points}
                </Text>
              )}
              <Text style={styles.summaryLine}>
                Total units = {snapshot.total_units}
              </Text>
              <Text style={styles.cgpa}>
                Final CGPA ={" "}
                {typeof snapshot.cgpa === "number"
                  ? `${formatGpa(snapshot.cgpa)} / ${MAX_GRADE_POINT.toFixed(2)}`
                  : "—"}
              </Text>
            </View>

            <View style={styles.qrBlock}>
              <Image src={qrDataUrl} style={styles.qr} />
              <View style={styles.qrText}>
                <Text style={styles.qrHeading}>
                  Scan to verify this transcript
                </Text>
                <Text style={styles.qrCode}>{code}</Text>
                <Text style={styles.qrUrl}>{verifyUrl}</Text>
              </View>
            </View>
          </View>

          {/* Row 2: HOD signature. The empty space above the line is for the signature / stamp. */}
          <View style={styles.signatureBlock}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>
              {lh.hod_name.toUpperCase()}
            </Text>
            <Text style={styles.signatureTitle}>{lh.hod_title}</Text>
          </View>
        </View>

        {/* ============================ FOOTER (every page) ============================ */}
        <View style={styles.footer} fixed>
          <View style={styles.footerRow}>
            <Text>
              {toTitleCase(student.name)} · REG. {student.reg_number} · Ref{" "}
              {code}
            </Text>
            <Text
              render={({ pageNumber, totalPages }) =>
                `Page ${pageNumber} of ${totalPages}`
              }
            />
          </View>
          <Text style={styles.copyright}>
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </Text>
        </View>
      </Page>
    </Document>
  );
}

/* ------------------------------------------------------------------------------------------
 * STYLES  (this is the part to edit to change the look)
 * Units are PDF points: A4 is 595 x 842 points. Fonts available without extra files:
 * Helvetica, Helvetica-Bold, Times-Roman, Times-Bold, Courier, Courier-Bold.
 * ---------------------------------------------------------------------------------------- */
const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingHorizontal: 40,
    paddingBottom: 60, // leaves room for the footer
    fontFamily: "Times-Roman",
    fontSize: 10,
    color: THEME.text,
  },

  /* --- Letterhead --- */
  letterheadTop: { flexDirection: "row", alignItems: "center" },
  logo: { width: 66, height: 71, marginRight: 12 },
  letterheadTitles: { flex: 1, alignItems: "center" },
  universityName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 17,
    color: THEME.green,
    letterSpacing: 0.2,
  },
  schoolName: { fontFamily: "Times-Bold", fontSize: 10.5, marginTop: 5 },
  departmentName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10.5,
    color: THEME.green,
    marginTop: 5,
  },

  letterheadDetails: { flexDirection: "row", marginTop: 14 },
  detailsLeft: { flex: 1.45, paddingRight: 16 },
  detailsRight: { flex: 1 },
  detailLine: { fontSize: 8.5 },
  credentials: {
    fontFamily: "Times-Bold",
    fontSize: 7.5,
    marginTop: 1.5,
    lineHeight: 1.3,
  },
  contactLine: { fontSize: 8.5, marginTop: 2 },
  label: { fontFamily: "Helvetica-Bold", fontSize: 8, color: THEME.accent },
  strong: { fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  email: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: THEME.link,
    textDecoration: "underline",
  },

  refRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  refText: { fontSize: 9.5 },
  rule: {
    borderBottomWidth: 1.5,
    borderBottomColor: THEME.green,
    marginTop: 6,
  },

  /* --- Opening text --- */
  certifiedTitle: {
    fontFamily: "Times-Bold",
    fontSize: 10.5,
    lineHeight: 1.4,
    marginTop: 18,
  },
  intro: { fontSize: 10, lineHeight: 1.45, marginTop: 8 },

  /* --- Semester blocks --- */
  semester: { marginTop: 14 },
  semesterHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 4,
  },
  semesterHeading: { fontFamily: "Times-Bold", fontSize: 11 },
  semesterSession: { fontSize: 8.5, color: THEME.muted },

  // Grid: the table has top + left borders, every cell has right + bottom borders
  table: {
    borderTopWidth: 0.6,
    borderLeftWidth: 0.6,
    borderColor: THEME.border,
  },
  row: { flexDirection: "row" },
  headerRow: { backgroundColor: THEME.greenTint },
  zebraRow: { backgroundColor: THEME.zebra },
  totalRow: { backgroundColor: THEME.greenTint },
  cell: {
    paddingVertical: 2.6, // row height: raise for roomier rows, lower to fit more per page
    paddingHorizontal: 5,
    fontSize: 9.3,
    borderRightWidth: 0.6,
    borderBottomWidth: 0.6,
    borderColor: THEME.border,
  },
  headerCell: { fontFamily: "Times-Bold", fontSize: 9 },
  totalLabel: { fontFamily: "Times-Bold", textAlign: "right" },
  gpa: { fontFamily: "Times-Bold", fontSize: 10.5, marginTop: 5 },

  /* --- Summary, signature, QR --- */
  closing: { marginTop: 18 },
  closingTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  summaryBox: {
    borderWidth: 1,
    borderColor: THEME.green,
    paddingVertical: 7,
    paddingHorizontal: 10,
    alignSelf: "flex-start",
    minWidth: 200,
  },
  summaryLine: { fontFamily: "Times-Bold", fontSize: 10.5, marginBottom: 2 },
  cgpa: {
    fontFamily: "Times-Bold",
    fontSize: 12.5,
    color: THEME.green,
    marginTop: 2,
  },

  signatureBlock: { width: 190, paddingTop: 34, marginTop: 4 }, // paddingTop = empty space for the signature
  signatureLine: { borderTopWidth: 0.8, borderTopColor: THEME.text },
  signatureName: { fontFamily: "Times-Bold", fontSize: 10, marginTop: 4 },
  signatureTitle: { fontSize: 9.5, marginTop: 1 },

  qrBlock: { flexDirection: "row", alignItems: "center" },
  qr: { width: 70, height: 70 },
  qrText: { marginLeft: 8, maxWidth: 200 },
  qrHeading: { fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  qrCode: {
    fontFamily: "Courier-Bold",
    fontSize: 11,
    marginTop: 3,
    color: THEME.green,
  },
  qrUrl: { fontSize: 6.5, color: THEME.muted, marginTop: 3 },

  /* --- Footer --- */
  footer: { position: "absolute", left: 40, right: 40, bottom: 22 },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.6,
    borderTopColor: THEME.border,
    paddingTop: 4,
    fontSize: 7.5,
    color: THEME.muted,
  },
  copyright: {
    fontSize: 7.5,
    color: THEME.muted,
    textAlign: "center",
    marginTop: 3,
  },
});
