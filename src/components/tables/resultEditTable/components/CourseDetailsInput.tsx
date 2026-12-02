import {
  ConfidenceSelectOption,
  ConfidenceSelectType,
} from "@/app/types/resultsUpload";
import { SetStateAction } from "react";

interface CourseDetailInputProps {
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setConfidenceLevel: React.Dispatch<SetStateAction<ConfidenceSelectOption>>;
  confidenceLevel: ConfidenceSelectOption;
  confidenceSelectOptions: ConfidenceSelectType;
  filteredCount: number;
}

export function CourseDetailsInput({
  searchQuery,
  setSearchQuery,
  setConfidenceLevel,
  confidenceLevel,
  confidenceSelectOptions,
  filteredCount,
}: CourseDetailInputProps) {
  return (
    <div className="flex gap-4 w-full items-center justify-between">
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="modal-input px-2 py-1"
        placeholder="Search by name or RegNo..."
      />

      <select
        onChange={(e) =>
          setConfidenceLevel(e.target.value as ConfidenceSelectOption)
        }
        value={confidenceLevel}
        className="modal-input"
      >
        {confidenceSelectOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <p className="whitespace-nowrap">{filteredCount} results found</p>
    </div>
  );
}
