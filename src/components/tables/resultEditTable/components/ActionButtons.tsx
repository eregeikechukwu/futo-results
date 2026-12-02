import {
  handleExportToExcel,
  handleImportFromExcel,
  handleDownloadTemplate,
} from "@/helpers/resultEdit";
import { handleRedo, handleUndo } from "../handlers";
import { RotateCcw, Download, Upload, Eye, EyeOff } from "lucide-react";
import { ParsedResult } from "@/app/types/resultsUpload";

export function ActionButtons({
  parsedJson,
  courseCode,
  history,
  historyIndex,
  setParsedJson,
  setHistoryIndex,
}: {
  parsedJson: ParsedResult[];
  courseCode: string;
  history: ParsedResult[][];
  historyIndex: number;
  setParsedJson: React.Dispatch<React.SetStateAction<ParsedResult[]>>;
  setHistoryIndex: React.Dispatch<React.SetStateAction<number>>;
}) {
  return (
    <div className="flex gap-4 flex-wrap">
      <button
        onClick={() =>
          handleUndo(history, historyIndex, setParsedJson, setHistoryIndex)
        }
        disabled={historyIndex <= 0}
        className="px-12 py-8 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        title="Undo last change"
      >
        <RotateCcw size={16} /> Undo
      </button>
      <button
        onClick={() =>
          handleRedo(history, historyIndex, setParsedJson, setHistoryIndex)
        }
        disabled={historyIndex >= history.length - 1}
        className="px-12 py-8 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        title="Redo last change"
      >
        <RotateCcw size={16} className="rotate-180" /> Redo
      </button>
      <button
        onClick={() => handleExportToExcel(parsedJson, courseCode)}
        className="px-12 py-8 bg-green-100 text-green-700 rounded-lg text-sm hover:bg-green-200 transition-all flex items-center gap-2"
        title="Export to Excel"
      >
        <Download size={16} /> Export
      </button>
      <button
        onClick={() => handleImportFromExcel(setParsedJson)}
        className="px-12 py-8 bg-orange-100 text-orange-700 rounded-lg text-sm hover:bg-orange-200 transition-all flex items-center gap-2"
        title="Import from Excel"
      >
        <Upload size={16} /> Import
      </button>
      <button
        onClick={handleDownloadTemplate}
        className="px-12 py-8 bg-purple-100 text-purple-700 rounded-lg text-sm hover:bg-purple-200 transition-all flex items-center gap-2"
        title="Download template"
      >
        <Download size={16} /> Template
      </button>
    </div>
  );
}
