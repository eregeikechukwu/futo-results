/**
 * The course results PDF layout ("OFFICIAL GRADE REPORT").
 *
 * Every page has the same frame:
 *   TOP (repeats on every page)    title + info bar + table column headings
 *   MIDDLE                         the student rows (flow onto as many pages as needed)
 *   BOTTOM (repeats on every page) Date / Dean of School / Examiner(s) signature spaces,
 *                                  grading system, page number
 *
 * To change how it LOOKS: edit the `styles` object at the bottom.
 * To change wording / grading scale / columns: edit the CONFIG section just below.
 * Nothing in this file talks to the database; it only draws what it is given.
 */
import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { DepartmentData } from "./courseResultsTypes";
import { CourseData, ResultEntry } from "@/app/types/advisor";

// Never split words with a hyphen at line ends (official document); wrap only at spaces.
Font.registerHyphenationCallback((word) => [word]);

/* ------------------------------------------------------------------------------------------
 * CONFIG: edit these freely
 * ---------------------------------------------------------------------------------------- */

const UNIVERSITY_NAME = "FEDERAL UNIVERSITY OF TECHNOLOGY, OWERRI";
const REPORT_TITLE = "OFFICIAL GRADE REPORT";

/** Printed in the bottom box of every page (copied from your sample sheets). */
const GRADING_SYSTEM = [
  ["70% and Above: A", "45% - 49%: D"],
  ["60% - 69%: B", "40% - 44%: E"],
  ["50% - 59%: C", "Below 40%: F"],
];

/**
 * Table columns, left to right. `width` is a percentage; all widths must add up to 100.
 * `key` decides what goes in the cell (see `cellText`). To add/remove a column, edit this list
 * AND the matching case in `cellText`.
 */
const COLUMNS = [
  { key: "sn", label: "S/N", width: 5, align: "center" },
  { key: "name", label: "FULL NAME", width: 26, align: "left" },
  { key: "regNo", label: "REG. NO.", width: 14, align: "center" },
  { key: "program", label: "PROGRAM", width: 10, align: "center" },
  { key: "test", label: "TEST", width: 7, align: "center" },
  { key: "lab", label: "LAB", width: 7, align: "center" },
  { key: "exam", label: "EXAM", width: 7, align: "center" },
  { key: "total", label: "TOTAL", width: 8, align: "center" },
  { key: "grade", label: "GRADE", width: 7, align: "center" },
  { key: "remark", label: "REMARK", width: 8, align: "center" },
] as const;

type ColumnKey = (typeof COLUMNS)[number]["key"];

/* ------------------------------------------------------------------------------------------
 * HELPERS (small, pure functions)
 * ---------------------------------------------------------------------------------------- */

/**
 * `term` comes in as one string. We pull the session ("2023/2024") out of it and treat whatever
 * is left as the semester name.
 *   "HARMATTAN"              -> semester "HARMATTAN", session ""
 *   "HARMATTAN, 2023/2024"   -> semester "HARMATTAN", session "2023/2024"
 * If your term text looks different, fix it here.
 */
function splitTerm(term: string): { semester: string; session: string } {
  const session =
    term.match(/\d{4}\s*\/\s*\d{4}/)?.[0].replace(/\s/g, "") ?? "";
  const semester = term
    .replace(/\d{4}\s*\/\s*\d{4}/, "") // remove the session
    .replace(/[,\-–()]/g, " ") // remove separators
    .replace(/\bsemester\b/i, "") // "Harmattan Semester" -> "Harmattan"
    .replace(/\s+/g, " ")
    .trim();
  return { semester: semester.toUpperCase(), session };
}

/**
 * Should the score column be blank for everyone? True when nobody has a real score in it
 * (all null or 0), like the LAB column on a course without a lab. Matches your sample sheets,
 * where the LAB (or TEST/EXAM) column is simply empty.
 */
function columnIsEmpty(
  entries: ResultEntry[],
  field: "test_score" | "lab_score" | "exam_score",
): boolean {
  return entries.every((e) => !e[field]);
}

/** A score for display: null/undefined -> blank, numbers -> as is (so a real 0 still prints). */
function scoreText(value: number | null | undefined, hide: boolean): string {
  return hide || value === null || value === undefined ? "" : String(value);
}

/** Oldest-first alphabetical by reg number, like the official sheets. Returns a new array. */
function sortByRegNo(entries: ResultEntry[]): ResultEntry[] {
  return [...entries].sort((a, b) =>
    a.students.reg_number.localeCompare(b.students.reg_number),
  );
}

/* ------------------------------------------------------------------------------------------
 * THE DOCUMENT
 * ---------------------------------------------------------------------------------------- */
export interface CourseResultsPdfProps {
  entries: ResultEntry[];
  course: CourseData;
  department: DepartmentData;
}

export function CourseResultsPdf({
  entries,
  course,
  department,
}: CourseResultsPdfProps) {
  const rows = sortByRegNo(entries);
  const { semester, session } = splitTerm(course.term);

  // Decide once which score columns are completely empty
  const hide = {
    test: columnIsEmpty(rows, "test_score"),
    lab: columnIsEmpty(rows, "lab_score"),
    exam: columnIsEmpty(rows, "exam_score"),
  };

  /** What goes in each cell. `index` is the 0-based row number (S/N = index + 1). */
  function cellText(key: ColumnKey, entry: ResultEntry, index: number): string {
    switch (key) {
      case "sn":
        return String(index + 1);
      case "regNo":
        return entry.students.reg_number;
      case "name":
        return (entry.students.profiles?.full_name ?? "").toUpperCase();
      case "program":
        return department.code;
      case "test":
        return scoreText(entry.test_score, hide.test);
      case "lab":
        return scoreText(entry.lab_score, hide.lab);
      case "exam":
        return scoreText(entry.exam_score, hide.exam);
      case "total":
        return scoreText(entry.total_score, false);
      case "grade":
        return entry.grade ?? "";
      case "remark":
        return (entry.remark ?? "").toUpperCase();
    }
  }

  return (
    <Document
      title={`${course.courseCode} Results`}
      author="FUTO Student Results Portal"
    >
      {/* paddingTop/Bottom are small because the fixed header/footer below take their own space */}
      <Page size="A4" style={styles.page}>
        {/* ======================= TOP: repeats on every page (fixed) ======================= */}
        <View fixed>
          <Text style={styles.university}>{UNIVERSITY_NAME}</Text>
          <Text style={styles.reportTitle}>{REPORT_TITLE}</Text>

          {/* Info bar: department + course title on the left, course details on the right */}
          <View style={styles.infoBar}>
            <View style={styles.infoLeft}>
              <Text style={styles.infoLine}>
                <Text style={styles.infoLabel}>Department: </Text>
                {department.name}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoLabel}>Course Title: </Text>
                {course.courseTitle}
              </Text>
            </View>
            <View style={styles.infoRight}>
              <Text style={styles.infoLine}>
                <Text style={styles.infoLabel}>Semester: </Text>
                {semester}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoLabel}>Session: </Text>
                {session}
              </Text>
              <Text style={styles.infoLine}>
                <Text style={styles.infoLabel}>Course Code: </Text>
                {course.courseCode}
                {"     "}
                <Text style={styles.infoLabel}>Units: </Text>
                {course.unit}
              </Text>
            </View>
          </View>

          {/* Table column headings (also repeated on every page) */}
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
        </View>

        {/* ======================= MIDDLE: the student rows ======================= */}
        <View>
          {rows.map((entry, index) => (
            // wrap={false}: a row is never cut in half by a page break
            <View key={entry.id} style={styles.row} wrap={false}>
              {COLUMNS.map((col) => (
                <Text
                  key={col.key}
                  style={[
                    styles.cell,
                    { width: `${col.width}%`, textAlign: col.align },
                    // Make the grade stand out slightly
                    col.key === "grade" ? styles.boldCell : {},
                  ]}
                >
                  {cellText(col.key, entry, index)}
                </Text>
              ))}
            </View>
          ))}
          {rows.length === 0 && (
            <Text style={styles.empty}>
              No results uploaded for this course yet.
            </Text>
          )}
        </View>

        {/* ======================= BOTTOM: repeats on every page (fixed) ======================= */}
        <View fixed style={styles.footer}>
          {/* Signature spaces: the line is the empty space to sign/write on */}
          <View style={styles.signRow}>
            <View style={styles.signBox}>
              <View style={styles.signLine} />
              <Text style={styles.signLabel}>Date</Text>
            </View>
            <View style={styles.signBox}>
              <View style={styles.signLine} />
              <Text style={styles.signLabel}>Dean of School</Text>
            </View>
            <View style={styles.signBox}>
              <View style={styles.signLine} />
              <Text style={styles.signLabel}>Examiner(s)</Text>
            </View>
          </View>

          {/* Grading system box */}
          <View style={styles.gradingBox}>
            <Text style={styles.gradingTitle}>Grading System:</Text>
            {GRADING_SYSTEM.map((pair, i) => (
              <View key={i} style={styles.gradingRow}>
                <Text style={styles.gradingCell}>{pair[0]}</Text>
                <Text style={styles.gradingCell}>{pair[1]}</Text>
              </View>
            ))}
          </View>

          {/* Page number: render functions run once per page */}
          <Text
            style={styles.pageNumber}
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} of ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}

/* ------------------------------------------------------------------------------------------
 * STYLES: tweak sizes/spacing here
 * Page is A4 portrait (595 x 842 points). The footer is ~150pt tall, so paddingBottom reserves it.
 * If you make the footer taller, raise paddingBottom by the same amount or rows will overlap it.
 * ---------------------------------------------------------------------------------------- */
const BORDER = "#333333";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 9,
    paddingTop: 28,
    paddingHorizontal: 28,
    paddingBottom: 165, // space reserved for the fixed footer
    color: "#111111",
  },

  // ---- top ----
  university: {
    fontFamily: "Helvetica-Bold",
    fontSize: 15,
    textAlign: "center",
  },
  reportTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 13,
    textAlign: "center",
    marginTop: 3,
    marginBottom: 10,
  },
  infoBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLeft: { width: "50%", paddingRight: 10 },
  infoRight: { width: "50%" },
  infoLine: { fontSize: 10, marginBottom: 3 },
  infoLabel: { fontFamily: "Helvetica-Bold" },

  // ---- table ----
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.8,
    borderBottomColor: BORDER,
    borderLeftWidth: 0.8,
    borderLeftColor: BORDER,
    minHeight: 17,
    alignItems: "stretch",
  },
  headerRow: {
    borderTopWidth: 0.8,
    borderTopColor: BORDER,
    backgroundColor: "#F0F0F0",
    borderLeftWidth: 0.8,
    borderLeftColor: BORDER,
  },
  cell: {
    fontSize: 8.5,
    paddingVertical: 4,
    paddingHorizontal: 3,
    borderRightWidth: 0.8,
    borderRightColor: BORDER,
  },
  headerCell: { fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  boldCell: { fontFamily: "Helvetica-Bold" },
  empty: { padding: 12, textAlign: "center", color: "#666666" },

  // ---- bottom ----
  footer: { position: "absolute", left: 28, right: 28, bottom: 22 },
  signRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  signBox: { width: "30%" },
  signLine: { height: 28, borderBottomWidth: 0.8, borderBottomColor: BORDER }, // 28pt of room to sign
  signLabel: { fontSize: 9, textAlign: "center", marginTop: 2 },
  gradingBox: {
    borderWidth: 0.8,
    borderColor: BORDER,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  gradingTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    textAlign: "center",
    marginBottom: 2,
  },
  gradingRow: { flexDirection: "row", justifyContent: "space-between" },
  gradingCell: { fontSize: 8.5, width: "48%", paddingVertical: 1 },
  pageNumber: {
    fontSize: 8,
    color: "#666666",
    textAlign: "right",
    marginTop: 4,
  },
});
