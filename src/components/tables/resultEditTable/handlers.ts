"use client";

import React, { useState, useCallback, useEffect } from "react";
import { ParsedResult, UploadResult } from "@/app/types/resultsUpload";

import toast from "react-hot-toast";
import { useUploadExcelResults } from "@/lib/hooks/useUploadResult";
import { errorToastHandler } from "@/helpers/errorHandler";

interface AdvisorProfile {
  id?: string;
}
type SetErrors = React.Dispatch<
  React.SetStateAction<Record<number, Record<string, string>>>
>;
type SetParsedJson = React.Dispatch<React.SetStateAction<ParsedResult[]>>;

type setHistoryIndex = React.Dispatch<React.SetStateAction<number>>;

interface SubmitHookResult {
  isPending: boolean;
  uploadResult: () => void;
}

export const handleUndo = (
  history: ParsedResult[][],
  historyIndex: number,
  setParsedJson: SetParsedJson,
  setHistoryIndex: setHistoryIndex,
): void => {
  if (historyIndex > 0) {
    const newIndex = historyIndex - 1;
    setParsedJson(history[newIndex]);
    setHistoryIndex(newIndex);
  }
};

export const handleRedo = (
  history: ParsedResult[][],
  historyIndex: number,
  setParsedJson: SetParsedJson,
  setHistoryIndex: setHistoryIndex,
): void => {
  if (historyIndex < history.length - 1) {
    const newIndex = historyIndex + 1;
    setParsedJson(history[newIndex]);
    setHistoryIndex(newIndex);
  }
};

export const useHandleSubmit = (
  parsedJson: ParsedResult[],
  courseOfferingId: string,
  advisorProfile: AdvisorProfile | null | undefined,
  closeEditting: () => void,
): SubmitHookResult => {
  const {
    mutate: uploadResultMutate,
    isPending,
    error,
  } = useUploadExcelResults();

  //  submission logic here

  // Formatted result should remove the duplictae row of a duplicate regno.
  const formattedResults: UploadResult[] = parsedJson.map((entry) => ({
    reg_number: `${entry.regNo}`,
    test_score: Number(entry.test),
    exam_score: Number(entry.exam),
    lab_score: Number(entry.lab),
  }));

  const formattedUniqueResults: UploadResult[] = formattedResults.filter((entry, index, self) => {
    return index === self.findIndex((e) => e.reg_number === entry.reg_number);
  });

  const uploadResult = () =>
    uploadResultMutate(
      {
        courseOfferingId: courseOfferingId,
        parsedRows: formattedUniqueResults,
        advisorProfileId: advisorProfile?.id || "",
      },
      {
        onSuccess: (result) => {
          //   Build inofrmative success message
          const msg =
            result.unmatched.length > 0
              ? `${result.inserted} entries uploaded, ${result.unmatched.length} reg numbers not found: ${result.unmatched.join(",")}`
              : `${result.inserted} entries uploaded successfully.`;

          toast.success(msg, {
            duration: 20000,
          });
          setTimeout(() => {
            toast.success(
              "Go to the Results Management page and publish the results for students to view.",
            );
          }, 2500);
          closeEditting();
        },
        onError: (error) => {
          errorToastHandler(
            error,
            "Failed to upload results. Please try again.",
          );
        },
      },
    );

  return { isPending, uploadResult };
};

export const handleDeleteRow = (
  indexToDelete: number,
  setParsedJson: SetParsedJson,
  setErrors: SetErrors,
) => {
  setParsedJson((prev) => prev.filter((_, idx) => idx !== indexToDelete));
  setErrors((prev) => {
    const newErrors: Record<number, Record<string, string>> = {};
    Object.entries(prev).forEach(([index, rowErrors]) => {
      const numericIndex = Number(index);
      if (numericIndex < indexToDelete) newErrors[numericIndex] = rowErrors;
      else if (numericIndex > indexToDelete) {
        newErrors[numericIndex - 1] = rowErrors;
      }
    });
    return newErrors;
  });
};
