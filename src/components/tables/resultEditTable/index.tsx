"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
import { InfoCard } from "../../utilities";
import { useModalTemplate } from "../../modals/overlay";
import { AddResultForm } from "../../forms/addResult";
import {
  ConfidenceSelectOption,
  ParsedResult,
} from "@/app/types/resultsUpload";
import { Eye, EyeOff } from "lucide-react";
import {
  handleResultTableChange,
  resultStats,
  validateJsonData,
} from "@/helpers/resultEdit";
import toast from "react-hot-toast";
import { useAuth } from "@/contexts/AuthContext";
import { CoverLoader } from "../../secondary/loaders/coverLoader";
import ConfirmationModal from "../../secondary/confirmationModal";
import { handleDeleteRow, useHandleSubmit } from "./handlers";
import {
  buildStudentNameMap,
  confidenceSelectOptions,
  normalizeRegNo,
  tableHeaders,
} from "./utils";
import { ActionButtons } from "./components/ActionButtons";
import { QuickStatsPanel } from "./components/QuickStatsPanel";
import { CourseDetailsInput } from "./components/CourseDetailsInput";
import { Heading } from "./components/Heading";
import { TableRow } from "./components/TableRow";
import { AdvisorStudent } from "@/app/types/advisor";

export function ResultEditTable({
  courseCode,
  courseOfferingId,
  setParsedJson,
  parsedJson,
  studentsData,
  closeEditting,
  mode,
}: {
  courseCode: string;
  courseOfferingId: string;
  setParsedJson: React.Dispatch<React.SetStateAction<ParsedResult[]>>;
  parsedJson: ParsedResult[];
  studentsData: AdvisorStudent[] | null;
  closeEditting: () => void;
  mode: string;
}) {
  // errors -> row index -> field name -> error message
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>(
    {},
  );
  const [searchQuery, setSearchQuery] = useState("");

  const [lowConfidenceLevel, setLowConfidenceLevel] = useState(0.85); // Default threshold

  // STudents data map
  const nameMap = useMemo(() => {
    if (!studentsData) return new Map<string, string>();
    return buildStudentNameMap(studentsData);
  }, [studentsData]);

  //Confidence level selection state
  const [confidenceLevel, setConfidenceLevel] =
    useState<ConfidenceSelectOption>("all");

  // Get advisor data
  const { profile: advisorProfile } = useAuth();

  // Undo/Redo Stack
  const [history, setHistory] = useState<ParsedResult[][]>([parsedJson]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Column Visibility
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    {
      Confidence: true,
      Name: false,
      RegNo: true,
      Test: true,
      Lab: true,
      Exam: true,
      Total: false,
      Grade: false,
      Remark: false,
    },
  );

  // create a Set State for table rows that are of LowCOnfidence and have not beem edited yet
  const [lowConfidenceRows, setLowConfidenceRows] = useState<Set<string>>(
    new Set(
      parsedJson
        .filter((row) => (row.confidence ?? 0) < lowConfidenceLevel)
        .map((row) => row.id),
    ),
  );

  useEffect(() => {
    // Update lowConfidenceRows whenever parsedJson or lowConfidenceLevel changes
    const updatedLowConfidenceRows = new Set(
      parsedJson.map((row) =>
        (row.confidence ?? 0) < lowConfidenceLevel ? row.id : "",
      ),
    );
    setLowConfidenceRows(updatedLowConfidenceRows);
  }, [lowConfidenceLevel]);

  //Type course modal handler
  const { ModalTemplate, toggleModal } = useModalTemplate();
  // Confirmation modal state
  const [isCancelConfirmationOpen, setCancelConfirmationOpen] = useState(false);
  const [isPublishConfirmationOpen, setPublishConfirmationOpen] =
    useState(false);

  // Add to history when data changes
  useEffect(() => {
    if (JSON.stringify(parsedJson) !== JSON.stringify(history[historyIndex])) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(parsedJson);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  }, [parsedJson, history, historyIndex]);

  // Calculate stats
  const statsData = resultStats(parsedJson);

  //Main submission function
  const { uploadResult, isPending } = useHandleSubmit(
    parsedJson,
    courseOfferingId,
    advisorProfile,
    closeEditting,
  );

  const handleSubmitCallback = useCallback(() => {
    if (!validateJsonData(parsedJson, setErrors)) {
      toast.error("Please fix validation errors before submitting");
      return;
    }
    if (!courseOfferingId?.trim()) {
      toast.error("No course offering selected");
      return;
    }
    if (parsedJson.length === 0) {
      toast.error("No results to submit");
      return;
    }

    setPublishConfirmationOpen(true);
  }, [courseCode, parsedJson, setErrors]);

  // Filter parsed data based on search query
  const filteredData = parsedJson
    .map((course, originalIndex) => ({ course, originalIndex }))
    .filter(({ course }) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        course.name?.toLowerCase().includes(query) ||
        String(course.regNo ?? "")
          .toLowerCase()
          .includes(query);

      const matchesConfidence =
        confidenceLevel === "all" ||
        (confidenceLevel === "low" &&
          (course.confidence ?? 0) < lowConfidenceLevel);

      return matchesSearch && matchesConfidence;
    });

  const filteredDataWithNames = filteredData.map(
    ({ course, originalIndex }) => ({
      course: {
        ...course,
        name: nameMap.get(normalizeRegNo(course.regNo)) ?? null,
      },
      originalIndex,
    }),
  );

  const toggleColumnVisibility = useCallback((column: string) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  }, []);

  // FUnction to add remove id from lowConfidenceRows set
  const updateLowConfidenceRows = useCallback(
    (rowId: string, isLowConfidence: boolean) => {
      setLowConfidenceRows((prev) => {
        const newSet = new Set(prev);
        if (isLowConfidence) {
          newSet.delete(rowId);
        }
        return newSet;
      });
    },
    [lowConfidenceRows],
  );

  // Taking care of matcching name to parsedJson
  const matchParsedJsonNames = useCallback(() => {
    console.log("Yesss I was caled");
    const parsedJsonWithMatchedNames = parsedJson.map((row) => {
      const matchingName = nameMap.get(normalizeRegNo(row.regNo));
      return {
        ...row,
        name: matchingName ?? null,
      };
    });
    setParsedJson(parsedJsonWithMatchedNames);
  }, []);

  useEffect(() => {
    matchParsedJsonNames();
  }, []);

  console.log(nameMap.keys(), "Parsed JSON");

  const addNameToParsedJson = useCallback(
    (fieldName: string) => {
      if (fieldName === "regNo" || fieldName === "regNumber") {
        matchParsedJsonNames;
      }
    },
    [parsedJson],
  );

  const errorCount = Object.keys(errors).length;
  const hasErrors = errorCount > 0;

  return (
    <div className="dashboard-container flex flex-col gap-24">
      {/* Heading and Buttons */}
      <Heading
        mode={mode}
        setCancelConfirmationOpen={setCancelConfirmationOpen}
        toggleModal={toggleModal}
        handleSubmitCallback={handleSubmitCallback}
      />

      <InfoCard
        type="warning"
        heading={`${mode[0].toUpperCase() + mode.slice(1)} Extraction Complete`}
        variant="medium"
      >
        {
          " Please review the extracted data below. You can edit any incorrect entries by clicking on them. After reviewing and saving the results, you can go to the Results Management page and publish the results for students to view. \nThe rows highlighted in orange indicate low confidence in the extracted data. Please pay special attention to these rows and make any necessary corrections before saving."
        }
      </InfoCard>

      {/* Course details input */}
      <CourseDetailsInput
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        setConfidenceLevel={setConfidenceLevel}
        confidenceLevel={confidenceLevel}
        lowConfidenceLevel={lowConfidenceLevel}
        setLowConfidenceLevel={setLowConfidenceLevel}
        confidenceSelectOptions={confidenceSelectOptions}
        filteredCount={filteredData.length}
      />

      {/* Quick Stats Panel */}
      <QuickStatsPanel
        statsData={statsData}
        hasErrors={hasErrors}
        errorCount={errorCount}
      />

      {/* Grade Distribution */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm font-semibold mb-2">Grade Distribution</p>
        <div className="flex gap-2">
          {["A", "B", "C", "D", "E", "F"].map((grade) => (
            <div key={grade} className="flex flex-col items-center">
              <div className="text-sm font-bold">{grade}</div>
              <div className="text-xs text-gray-600">
                {(statsData.gradeDistribution as Record<string, number>)[
                  grade
                ] || 0}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <ActionButtons
        parsedJson={parsedJson}
        history={history}
        historyIndex={historyIndex}
        setParsedJson={setParsedJson}
        setHistoryIndex={setHistoryIndex}
        courseCode={courseCode}
      />

      {/* Column Visibility Toggle */}
      <div className="bg-gray-50 p-3 rounded-lg">
        <p className="text-sm font-semibold mb-2">Show/Hide Columns</p>
        <div className="flex gap-4 flex-wrap">
          {tableHeaders.map((header) => (
            <button
              key={header}
              onClick={() => toggleColumnVisibility(header)}
              className={`px-3 py-2 rounded text-sm flex items-center gap-1 ${
                visibleColumns[header]
                  ? "bg-blue-500 text-white"
                  : "bg-gray-300 text-gray-700"
              } hover:opacity-80 transition-all`}
            >
              {visibleColumns[header] ? (
                <Eye size={14} />
              ) : (
                <EyeOff size={14} />
              )}
              {header}
            </button>
          ))}
        </div>
      </div>

      {/* Edit table */}
      <div className="overflow-auto">
        <table className="table overflow-auto">
          <thead>
            <tr>
              <th>S/N</th>
              {tableHeaders.map((header) =>
                visibleColumns[header] ? <th key={header}>{header}</th> : null,
              )}
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredDataWithNames.map(({ course, originalIndex }, index) => {
              //  Send row without fieldConfidence object in the data
              const { fieldConfidence, ...courseWithoutFieldConfidence } =
                course;
              return (
                <TableRow
                  key={originalIndex}
                  course={courseWithoutFieldConfidence}
                  fieldConfidence={fieldConfidence}
                  index={originalIndex}
                  displayIndex={index + 1}
                  errors={errors}
                  lowConfidenceLevel={lowConfidenceLevel}
                  lowConfidenceRows={lowConfidenceRows}
                  updateLowConfidenceRows={updateLowConfidenceRows}
                  matchParsedJsonNames={matchParsedJsonNames}
                  handleChange={(rowIndex, field, value) =>
                    handleResultTableChange(
                      rowIndex,
                      field,
                      value,
                      nameMap,
                      setErrors,
                      setParsedJson,
                    )
                  }
                  onDelete={() =>
                    handleDeleteRow(originalIndex, setParsedJson, setErrors)
                  }
                  visibleColumns={visibleColumns}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Type result modal */}
      <ModalTemplate title="Type Result">
        <AddResultForm
          toggleModal={toggleModal}
          setParsedJson={setParsedJson}
        />
      </ModalTemplate>

      {/* Loader that covers the table */}
      {isPending && <CoverLoader />}

      {/* COnfirmation */}
      <ConfirmationModal
        open={isCancelConfirmationOpen}
        onCancel={() => setCancelConfirmationOpen(false)}
        message="discard your changes and close the editor"
        variant="warning"
        onConfirm={closeEditting}
      />
      {/* COnfirmation */}
      <ConfirmationModal
        open={isPublishConfirmationOpen}
        onCancel={() => setPublishConfirmationOpen(false)}
        message="Approve and save results"
        variant="warning"
        confirmLabel="Approve"
        canBeUndone={true}
        onConfirm={uploadResult}
        isMutating={isPending}
      />
    </div>
  );
}
