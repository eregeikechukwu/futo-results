import {
  ConfidenceSelectOption,
  ConfidenceSelectType,
} from "@/app/types/resultsUpload";
import { Label } from "@/components/modals/reUsables";
import { ClearTextFieldButton } from "@/components/secondary/common";
import { X } from "lucide-react";
import { SetStateAction } from "react";

interface CourseDetailInputProps {
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setConfidenceLevel: React.Dispatch<SetStateAction<ConfidenceSelectOption>>;
  confidenceLevel: ConfidenceSelectOption;
  confidenceSelectOptions: ConfidenceSelectType;
  filteredCount: number;
  lowConfidenceLevel: number;
  setLowConfidenceLevel: React.Dispatch<SetStateAction<number>>;
}

export function CourseDetailsInput({
  searchQuery,
  setSearchQuery,
  setConfidenceLevel,
  confidenceLevel,
  confidenceSelectOptions,
  filteredCount,
  lowConfidenceLevel,
  setLowConfidenceLevel,
}: CourseDetailInputProps) {
  return (
    <div className="flex gap-4 w-full items-center justify-between">
      <div className="modal-field">
        <Label htmlFor="search-query">Search:</Label>

        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-2 py-1"
            placeholder="Search by name or RegNo..."
          />

          {/* CLear field button */}
          <ClearTextFieldButton
            value={searchQuery}
            onClickClear={() => setSearchQuery("")}
          />
        </div>
      </div>

      {/* Confidence Level */}
      <div className="modal-field">
        <Label htmlFor="confidence-level">Confidence Level:</Label>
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
      </div>

      {/* Change Confidence Level threshold */}
      <div className="modal-field">
        <Label htmlFor="low-confident-level">Low Confidence Threshold:</Label>
        <input
          type="range"
          id="low-confident-level"
          min="0"
          max="1"
          step="0.1"
          value={lowConfidenceLevel}
          onChange={(e) => setLowConfidenceLevel(parseFloat(e.target.value))}
        />
      </div>

      <p className="whitespace-nowrap">{filteredCount} results found</p>
    </div>
  );
}
