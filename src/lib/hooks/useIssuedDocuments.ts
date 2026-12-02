import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  IssuedDocument,
  IssuedTranscript,
  VerifyResult,
} from "@/app/types/transcripts";
import { DOC_CODE_REGEX, transcriptKeys } from "@/lib/constants/transcripts";
import { createSupabaseClient } from "@/lib/supabase/client";

export function useIssuedDocuments(studentId: string | null) {
  return useQuery({
    queryKey: transcriptKeys.issued(studentId ?? "none"),
    enabled: !!studentId,
    queryFn: async () => {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase
        .from("issued_documents")
        .select("id, code, issued_at, revoked, snapshot")
        .eq("student_id", studentId)
        .order("issued_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as IssuedDocument[];
    },
  });
}

export function useIssueTranscript() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (p_student_id: string) => {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase.rpc("issue_transcript", {
        p_student_id,
      });

      if (error) throw new Error(error.message);
      return data as IssuedTranscript;
    },
    onSuccess: (issued, p_student_id) => {
      queryClient.invalidateQueries({
        queryKey: transcriptKeys.issued(p_student_id),
      });
    },
  });
}

export function useVerifyDocument(code: string | null) {
  return useQuery({
    queryKey: transcriptKeys.verify(code ?? ""),
    enabled: !!code && DOC_CODE_REGEX.test(code),
    retry: false,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase.rpc("verify_document", {
        p_code: code,
      });

      if (error) throw new Error(error.message);
      return data as VerifyResult;
    },
  });
}
