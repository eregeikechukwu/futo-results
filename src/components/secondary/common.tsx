import { CourseData } from "@/app/types/advisor";
import { X } from "lucide-react";

export function Error({ children }: { children: React.ReactNode }) {
  return (
    <p className="error" role="alert">
      {children}
    </p>
  );
}

export function ModalForm({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-16 max-h-92 overflow-y-scroll scrollbar pb-2! ">
      {children}
    </div>
  );
}

export function DashboardContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="relative flex flex-col gap-32">{children}</div>;
}

export function ClearTextFieldButton({
  onClickClear,
  value,
  disabled,
  shouldShow = true,
}: {
  onClickClear: () => void;
  value?: string | number | null | undefined;
  disabled?: boolean;
  shouldShow?: boolean;
}) {
  if (!value || !shouldShow) return null;
  return (
    <button
      className="modal-input-button"
      onClick={onClickClear}
      disabled={disabled}
    >
      <X className="w-16 h-16" stroke="#6B7280" />
    </button>
  );
}
