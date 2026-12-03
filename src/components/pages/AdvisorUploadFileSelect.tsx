"use client";

import { useFileDragDrop } from "@/app/hooks/useFileDragDrop";
import { excelUploadFormats } from "@/utils/systemUtils";
import { BrainCircuit, FileSpreadsheet } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InfoCard } from "../utilities";
import { Modal } from "../modals/overlay";
import { ProgressBar } from "../secondary/ocrProgress";
import { AdvisorStudent, Progress } from "@/app/types/advisor";
import { useExcelParser } from "../../lib/excelToJson";
import { ParsedResult } from "@/app/types/resultsUpload";
import toast from "react-hot-toast";
import { useOcrUpload } from "@/lib/hooks/useOcrUpload";
import { useAuth } from "@/contexts/AuthContext";
import { errorToastHandler } from "@/helpers/errorHandler";

export function useAdvisorUploadFileSelect(
  setParsedJson: React.Dispatch<React.SetStateAction<ParsedResult[]>>,
  setStudentsData: React.Dispatch<
    React.SetStateAction<AdvisorStudent[] | null>
  >,
  course: string,
) {
  const [mode, setMode] = useState<"excel" | "ocr">("excel");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<unknown | null>(false);
  const [progress, setProgress] = useState<Progress>({
    percent: 0,
    phase: "idle",
    message: "Ready to upload",
  });
  const fileRef = useRef<File | null>(null);
  // Advisor info hook
  const { profile } = useAuth();

  // OCR processing hook
  const { uploadImage, error: ocrError } = useOcrUpload(setProgress);

  //Excel Processing hook
  const { isLoading, error: excelError, parseFile } = useExcelParser();

  //MOdal to display progress
  const [modalState, setModalState] = useState(false);
  const toggleLoader = useCallback(() => {
    setModalState((prev) => {
      if (!errorMessage) {
        return prev === false ? true : prev;
      } else return !prev;
    });
  }, [errorMessage, progress]);

  const onClose = () => {
    setModalState(false);
    fileRef.current = null;
    setError(null);
    setErrorMessage(null);
  };

  const resetModalProgress = () => {
    setProgress({
      percent: 0,
      phase: "idle",
      message: "Ready to upload",
    });
  };

  const closeUploadPhase = (data: ParsedResult[]) => {
    setTimeout(() => {
      //dont brreak this order
      setModalState(false);
      resetModalProgress();
      setParsedJson(data || []);
    }, 800);
  };

  const onFileSelected = async (file: File) => {
    toggleLoader();
    fileRef.current = file;
    setErrorMessage(null);
    setProgress({
      percent: 0,
      phase: "idle",
      message: "Ready to upload",
    });

    try {
      // Only call ONCE with progress callback

      if (
        excelUploadFormats.includes(file.name.slice(file.name.lastIndexOf(".")))
      ) {
        // Excel action
        const results = await parseFile(file);

        if (!results.success) {
          toast.error("Excel parsing failed: " + results.error);
          setErrorMessage(excelError);
          throw new Error(results.error);
        }
        setProgress({
          ...progress,
          percent: 100,
          phase: "done",
          message: "Excel parsing completed",
        });

        
        closeUploadPhase((results.data as unknown as ParsedResult[]) || []);
      } else {
        // OCR action
        if (!file) {
          toast.error("Please select a file");
          return;
        }

        const uploadResult = await uploadImage(file);
        if (!uploadResult) {
          throw new Error("OCR processing returned no result.");
        }
        const { data: resultsRows, studentsData } = uploadResult;

        console.log(studentsData, "The raw data");

        if (resultsRows.length === 0) {
          toast.error("No data extracted from the scanned document.");
          setModalState(false);
          return;
        }
          setStudentsData(studentsData);

        closeUploadPhase(
          (resultsRows.map((row) => ({
            ...row,
            id: crypto.randomUUID(),
          })) as ParsedResult[]) || [],
        );
      }
    } catch (error) {
      errorToastHandler(error, "File upload failed. Please try again.");
      setErrorMessage(error);
      fileRef.current = null;
    } finally {
      fileRef.current = null;
    }
  };
  // [course, fileRef, parseFile, ocrError, ocrResult, ocrStatus, profile?.id],
  // );

  const { handleDragLeave, handleDragOver, handleDrop, handleFileInput } =
    useFileDragDrop(setDragging, onFileSelected, setError, mode, fileRef);

  const modes = [
    {
      id: 1,
      name: "Excel",
      title: "Upload via Excel (Recommended)",
      fileType: ".xlsx, .xls, .csv",
      acceptedFormats: excelUploadFormats.join(","),
      title2: "Upload Excel Result sheet",
      instruction: "Drag and drop your Excel file here, or click to browse",
      colors: {
        borderActive: "border-blue-400",
        borderHover: "hover:border-blue-400",
        bg: "bg-blue-100",
        btnColor:
          "bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]",
        iconColor: "text-[var(--color-primary)]",
      },
    },
    {
      id: 2,
      name: "OCR",
      title: "Upload via Scan (OCR Beta)",
      fileType: "PDF, JPEG, PNG",
      acceptedFormats: "image/*",
      title2: "Upload Scanned Result sheet",
      instruction:
        "AI will extract data from your scanned document. Drag and drop your file here, or click to browse",
      colors: {
        borderActive: "border-purple-400",
        borderHover: "hover:border-purple-400",
        bg: "bg-purple-100",
        btnColor: "bg-purple-600 hover:bg-purple-700",
        iconColor: "text-purple-600",
      },
    },
  ];
  const activeMode = modes.find((m) => m.name.toLowerCase() === mode);

  const buttonCommonClasses =
    "cursor-pointer basis-1/2 rounded-lg lh-24 py-14 px-16 font-medium transition-colors center-child gap-8 ";

  //toggle modal

  const FileSelectComponent = useMemo(
    function FileSelectComponent() {
      return (
        <div className="animateFadeIn">
          <div className="dashboard-container">
            {/* switch between OCR and Excel upload */}
            <div className="flex p-4 rounded-small bg-(--color-background-mild)">
              {modes.map((m) => (
                <button
                  key={m.name}
                  className={`${buttonCommonClasses} ${
                    mode === m.name.toLowerCase()
                      ? "bg-white shadow-sm text-(--color-primary)"
                      : "text-(--color-text-link) hover:text-gray-800"
                  }`}
                  onClick={() =>
                    setMode(m.name.toLowerCase() as "excel" | "ocr")
                  }
                >
                  <span>
                    {m.name === "Excel" ? (
                      <FileSpreadsheet size={20} />
                    ) : (
                      <BrainCircuit size={20} />
                    )}
                  </span>
                  {m.title}
                </button>
              ))}
            </div>

            {/*File upload Dropzone */}
            <div
              className={`${!error && activeMode?.colors.borderHover} ${
                dragging && activeMode?.colors.borderActive
              } ${
                error ? "border-red-500" : ""
              } relative mt-28 p-48 border-dashed border-2 border-[#d1d5db] rounded-small center-child cursor-pointer transition-colors`}
            >
              {/* Actual upload drag pad */}
              <div
                className="absolute top-0 left-0 w-full h-full z-10"
                onClick={() => document.getElementById("fileInput")?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />

              <input
                type="file"
                className="hidden"
                id="fileInput"
                accept={activeMode?.acceptedFormats}
                onChange={handleFileInput}
              />
              <div className="flex flex-col items-center w-full h-full center-child">
                <div
                  className={`rounded-medium center-child mb-16  p-16 h-64 w-64 ${
                    activeMode?.colors.bg
                  } ${activeMode?.colors.iconColor} ${
                    dragging && "animate-bounce"
                  }`}
                >
                  {mode === "excel" ? (
                    <FileSpreadsheet size={25} />
                  ) : (
                    <BrainCircuit size={25} />
                  )}
                </div>
                <h3 className="text-medium mb-8">{activeMode?.title2}</h3>
                <p className=" mb-24 text-[var(--color-text-link)]">
                  {dragging ? "Drop your file here" : activeMode?.instruction}
                </p>
                <button
                  className={`${activeMode?.colors.btnColor}  mb-16 cursor-pointer text-white rounded-small transition-all py-12 px-24`}
                >
                  Choose File
                </button>
                <p
                  className={`${
                    error ? "text-red-500" : "text-(--color-text-passive)"
                  } text-14 mb-24`}
                >
                  {error
                    ? `Invalid file type. Please upload ${
                        mode === "excel"
                          ? "an Excel file (.xlsx, .xls, .csv)"
                          : "a PDF or image file (JPEG, PNG)."
                      }`
                    : ` Supported formats: ${activeMode?.fileType}`}
                </p>

                {/* OCR tips */}
                {mode === "ocr" && (
                  <InfoCard
                    type="info"
                    heading="OCR Tips for Best Results"
                    variant="medium"
                  >
                    {
                      "Use clear, high-resolution cameras\nEnsure text is clearly visible and not blurry\nAvoid shadows or poor lighting\nFocus your camera on just the table (reg Number and grades), and capture long sheets in batches for improved OCR precision."
                    }
                  </InfoCard>
                )}
              </div>
            </div>
          </div>

          {/* ---------- Display progress as MOdal --------- */}
          {progress.percent > 0 && (
            <Modal
              toggleModal={onClose}
              withTemplate={false}
              stall={!errorMessage}
              state={modalState}
            >
              <ProgressBar
                mode={mode}
                file={fileRef}
                retry={onFileSelected}
                errorMessage={errorMessage}
                progress={progress}
              />
            </Modal>
          )}
        </div>
      );
    },

    [mode, error, dragging, progress, toggleLoader, errorMessage, modalState],
  );

  return { FileSelectComponent, mode };
}
