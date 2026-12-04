/**
 * The functions the rest of the app calls (the "engine" entry points).
 *
 *   generateCourseResultsPdf(entries, course, department) -> the PDF as a Blob
 *   downloadCourseResultsPdf(entries, course, department) -> builds the PDF and downloads it
 *
 * Client-side only: call from a button's onClick inside a 'use client' component, e.g.
 *
 *   <button onClick={() => downloadCourseResultsPdf(entries, course, department)}>Print PDF</button>
 */
import type { DocumentProps } from "@react-pdf/renderer";
import { pdf } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import { CourseResultsPdf } from "./CourseResultsPdf";
import type { DepartmentData } from "./courseResultsTypes";
import { CourseData, ResultEntry } from "@/app/types/advisor";

/** Assemble the PDF document (not rendered yet). Also used by the test script. */
export function buildCourseResultsDocument(
  entries: ResultEntry[],
  course: CourseData,
  department: DepartmentData,
): ReactElement<DocumentProps> {
  return <CourseResultsPdf entries={entries} course={course} department={department} /> as ReactElement<DocumentProps>;
}

/** Build the PDF and return it as a Blob (handy if you want to preview or upload it instead). */
export async function generateCourseResultsPdf(
  entries: ResultEntry[],
  course: CourseData,
  department: DepartmentData,
): Promise<Blob> {
  return pdf(buildCourseResultsDocument(entries, course, department)).toBlob();
}

/** Build the PDF and download it, named like  MTH-101-results.pdf */
export async function downloadCourseResultsPdf(
  entries: ResultEntry[],
  course: CourseData,
  department: DepartmentData,
): Promise<void> {
  const blob = await generateCourseResultsPdf(entries, course, department);
  const safeCode = course.courseCode.trim().replace(/\s+/g, "-");
  saveBlob(blob, `${safeCode}-results.pdf`);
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
