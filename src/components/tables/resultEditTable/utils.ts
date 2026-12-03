import { AdvisorStudent } from "@/app/types/advisor";
import { ConfidenceSelectType } from "@/app/types/resultsUpload";
import {
  ConfidenceSelectOption,
  ParsedResult,
} from "@/app/types/resultsUpload";

// COnfidence level selt compoentn options
export const confidenceSelectOptions: ConfidenceSelectType = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Low",
    value: "low",
  },
];

export const tableHeaders = [
  "Confidence",
  "Name",
  "RegNo",
  "Test",
  "Lab",
  "Exam",
  "Total",
  "Grade",
  "Remark",
];

// lib/results/attachStudentNames.ts
export const normalizeRegNo = (value: unknown): string =>
  String(value ?? "")
    .replace(/\s+/g, "")
    .toUpperCase();

// { "20231370223" -> "Erege Nelson Ikechukwu", ... }
export function buildStudentNameMap(
  students: AdvisorStudent[],
): Map<string, string> {
console.log(students, "The students data");

  return new Map(students.map((s) => [normalizeRegNo(s.regNumber), s.name]));
}

export interface WithStudentName {
  studentName: string | null; // null = reg number not found in this advisor's students
}

export function attachStudentNames(
  parsedResults: ParsedResult[],
  names: Map<string, string>,
): (ParsedResult & WithStudentName)[] {
  return parsedResults.map((row) => ({
    ...row,
    studentName: names.get(normalizeRegNo(row.regNo)) ?? null,
  }));
}
