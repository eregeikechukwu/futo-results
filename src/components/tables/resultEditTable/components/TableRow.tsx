import { Course, ParsedResult } from "@/app/types/resultsUpload";
import {
  computeGrade,
  editCourseFields,
  gradeToneMap,
} from "@/utils/systemUtils";
import { useEffect, useState } from "react";
import { normalizeRegNo } from "../utils";

export function TableRow({
  course,
  index,
  displayIndex,
  errors,
  handleChange,
  fieldConfidence,
  lowConfidenceLevel,
  onDelete,
  visibleColumns,
  lowConfidenceRows,
  matchParsedJsonNames,
  updateLowConfidenceRows,
}: {
  course: Course;
  index: number;
  displayIndex: number;
  errors: Record<number, Record<string, string>>;
  handleChange: (index: number, field: string, value: string) => void;
  lowConfidenceLevel: number;
  onDelete: () => void;
  fieldConfidence: { [key: string]: number | null };
  visibleColumns: Record<string, boolean>;
  lowConfidenceRows: Set<string>;
  matchParsedJsonNames: (string) => void;
  updateLowConfidenceRows: (rowId: string, isLowConfidence: boolean) => void;
}) {
  const [tempValue, setTempValue] = useState(course);

  const courseConfidence = course.confidence === null ? 0 : course.confidence;
  const isConfidenceLow = courseConfidence < lowConfidenceLevel;

  useEffect(() => setTempValue(course), [course]);
  function calculateTotal(course: Course): number {
    const test = parseInt(course.test || "0");
    const lab = parseInt(course.lab || "0");
    const exam = parseInt(course.exam || "0");
    return (
      (isNaN(test) ? 0 : test) +
      (isNaN(lab) ? 0 : lab) +
      (isNaN(exam) ? 0 : exam)
    );
  }

  const confidenceRegardedColumns = ["regNo", "test", "lab", "exam"];

  const fieldStyles = (fieldName: string) => {
    const total = calculateTotal(tempValue);
    const computedGrade = computeGrade(total);
    const computedRemark = computedGrade === "F" ? "FAIL" : "PASS";

    if (fieldName === "grade") {
      return gradeToneMap[computedGrade].text;
    }

    if (fieldName === "remark") {
      switch (computedRemark) {
        case "PASS":
          return "#16a34a"; // green-600
        case "FAIL":
          return "#dc2626"; // red-600
        default:
          return "";
      }
    }

    if (fieldName === "confidence") {
      switch (true) {
        case courseConfidence < lowConfidenceLevel:
          return "#F97316";
        case courseConfidence < 0.6:
          return "#dc2626";
        case courseConfidence >= lowConfidenceLevel:
          "#16a34a";
        default:
          return "#16A34A";
      }
    }
    return undefined;
  };

  const lowestConfidenceColumn = Object.keys(fieldConfidence).find((key) => {
    const value = fieldConfidence[key];

    return (
      value ===
      Math.min(
        ...confidenceRegardedColumns.map(
          (col) => fieldConfidence[col] ?? Infinity,
        ),
      )
    );
  });

  const onInputChange = (value, field) => {
    handleChange(index, field.name, value);
    setTempValue({ ...tempValue, [field.name]: value });
    updateLowConfidenceRows(course.id, isConfidenceLow);

    // ---Exceptional conditions ----//
    // update matched names based on the new regNo
    if (field.name === "regNo") {
      if (course.name !== null && course.name !== undefined) {
        handleChange(index, "name", course.name);
      }
    }
  };

  return (
    <tr
      className={`${
        errors[index] && Object.keys(errors[index]).length > 0
          ? "bg-red-300!"
          : ""
      } ${lowConfidenceRows.has(course.id) && confidenceRegardedColumns.includes(lowestConfidenceColumn || "") ? "bg-orange-100!" : ""}`}
      data-confidence={isConfidenceLow}
    >
      <td className="text-center w-30">{displayIndex}</td>
      {editCourseFields.map((field, field_index) => {
        const fieldError = errors[index]?.[field.name];
        const value =
          field.name === "total"
            ? calculateTotal(tempValue)
            : field.name === "grade"
              ? computeGrade(calculateTotal(tempValue))
              : field.name === "remark"
                ? computeGrade(calculateTotal(tempValue)) === "F"
                  ? "FAIL"
                  : "PASS"
                : field.name === "confidence"
                  ? Math.round((course.confidence ?? 0) * 100)
                  : (course as Course)[field.name as keyof ParsedResult] || "";

        // Map lowercase field names to capitalized column headers
        const headerName =
          field.name.charAt(0).toUpperCase() + field.name.slice(1);

        // Skip rendering if column is hidden
        if (!visibleColumns[headerName]) return null;

        const lowestConfidenceValue = Math.min(
          ...(Object.values(fieldConfidence).filter((v) => v !== null) ??
            Infinity),
        );

        const isCellFlaggedLowConfidence =
          lowConfidenceRows.has(course.id) &&
          fieldConfidence[field.name] !== null &&
          confidenceRegardedColumns.includes(field.name) &&
          Number(fieldConfidence[field.name]) === lowestConfidenceValue;

        return (
          <td
            key={field.name}
            className={`${field.className} ${isCellFlaggedLowConfidence ? "bg-orange-200" : ""}`}
          >
            <div className="flex flex-col">
              <input
                value={value}
                maxLength={field.maxLength}
                onChange={(e) => {
                  handleChange(index, field.name, e.target.value);
                  setTempValue({ ...tempValue, [field.name]: e.target.value });
                  updateLowConfidenceRows(course.id, isConfidenceLow);
                  // matchParsedJsonNames(field.name);
                }}
                readOnly={field.readonly}
                key={`${field.name}-${field_index}`}
                type={field.type}
                placeholder={field.placeholder}
                style={{ color: fieldStyles(field.name) }}
                aria-invalid={fieldError ? true : undefined}
                className={`outline-none ${field.className} ${
                  fieldError
                    ? "rounded-sm! border-solid! border! border-red-500!"
                    : "border-none"
                }`}
              />
              {fieldError && (
                <div className="text-red-600! text-xs mt-1">{fieldError}</div>
              )}
            </div>
          </td>
        );
      })}
      <td className="flex items-center justify-center py-2">
        <button
          onClick={onDelete}
          className="px-12 py-6 bg-red-500 text-white rounded-sm text-sm hover:bg-red-600 active:opacity-90 transition-all cursor-pointer"
          title="Delete this row"
        >
          ✕
        </button>
      </td>
    </tr>
  );
}
