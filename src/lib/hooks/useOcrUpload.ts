import { useState, useCallback } from "react";
import { ParsedResult } from "@/app/types/resultsUpload";
import { createSupabaseClient } from "../supabase/client";
import { AdvisorStudent, Progress } from "@/app/types/advisor";
import { errorThrowHandler, errorToastHandler } from "@/helpers/errorHandler";
import { advisorDashboardKeys, gcTimeUni, staleTimeUni } from "./utils";
import { useAuth } from "@/contexts/AuthContext";
import toast from "react-hot-toast";
import { QueryClient } from "@tanstack/react-query";
import { fetchAdvisorStudents } from "../queries/advisorStudents";

// Shape the progress bar component expects

type Status = "uploading" | "processing" | "complete" | "error" | null;

export function useOcrUpload(
  setProgress: React.Dispatch<React.SetStateAction<Progress>>,
) {
  const [status, setStatus] = useState<Status>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [error, setError] = useState<unknown | null>(null);
  const [result, setResult] = useState<ParsedResult[] | null>(null);

  const { advisorData } = useAuth();

  const queryClient = new QueryClient();

  // for fetching students data after OCR

  // batchId is no longer sent anywhere (the function doesn't store anything).
  // Kept in the signature so existing callers don't break.
  const uploadImage = useCallback(
    async (file: File) => {
      const supabase = createSupabaseClient();

      // Reset everything from any previous upload
      setOcrLoading(true);
      setError(null);
      setResult(null);
      setStatus("uploading");
      setProgress({
        percent: 20,
        phase: "uploading",
        message: "Uploading image...",
      });

      // The function does upload + OCR in ONE request and we can't see inside it,
      // so we fake a slowly-moving bar (capped at 95%) until it responds.
      let percent = 20;
      const fakeProgress = setInterval(() => {
        percent = Math.floor(Math.min(percent + Math.random() * 10, 95));
        setStatus("processing");
        setProgress({
          percent,
          phase: "processing",
          message: "Processing image...",
        });
      }, 1000);

      try {
        // Pack the image into form data - the field name "image" must match the function
        const form = new FormData();
        form.append("image", file);

        const { data, error: fnError } = await supabase.functions.invoke(
          "ocr-worker",
          {
            body: form,
          },
        );

        if (fnError) {
          // The function puts its real error message in the response body
          const body = await fnError.context?.json?.().catch(() => null);
          errorThrowHandler(
            body?.error ?? fnError.message ?? "Unknown error during upload.",
          );
        }

        // Load student data/info from existing useStudents Hook. if result is empty, it means no students were found in the OCR result, so we don't need to fetch students data.
        let studentsData: AdvisorStudent[] | null = null;

        if (data.data && data.data.length > 0) {
          setProgress({
            percent,
            phase: "processing",
            message: "Fetching students names...",
          });

          studentsData = await queryClient.fetchQuery({
            queryKey: advisorDashboardKeys.students(),
            queryFn: () =>
              fetchAdvisorStudents(
                advisorData?.advisor_assignments[0]?.admission_year || 0,
                advisorData?.advisor_assignments[0].departments.id || "",
                advisorData?.id || "",
              ),
            staleTime: staleTimeUni,
            gcTime: gcTimeUni,
            retry: 2,
            retryDelay: (attemptIndex) =>
              Math.min(1000 * 2 ** attemptIndex, 30000), // exponential backoff, increase the delay between retries by 1000 up till attempIndex
          });
        }

        // The function returns { headers, data: [...rows], metadata, ... }
        // so the rows are in data.data
        setResult((prev) => [
          ...(prev || []),
          ...(data.data as ParsedResult[]),
        ]);

        // Watch for students data fetch

        // setStatus("complete");
        setProgress({
          percent: 100,
          phase: "done",
          message: "OCR processing complete!",
        });

        return { data: data.data as ParsedResult[], studentsData };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unknown error during upload.";
        setError(message);
        setStatus("error");
        setProgress({ percent: 0, phase: "error", message });
        // throw err; // lets the caller catch it too (remove if your callers don't use try/catch)
      } finally {
        // Runs on success AND failure, so the timer never leaks
        clearInterval(fakeProgress);
        setOcrLoading(false);
      }
    },
    [setProgress],
  );

  return { uploadImage, status, ocrLoading, error, result };
}
