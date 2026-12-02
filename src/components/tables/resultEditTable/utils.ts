import { ConfidenceSelectType } from "@/app/types/resultsUpload";

// COnfidence level selt compoentn options
export const confidenceSelectOptions: ConfidenceSelectType = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Low",
    value: "low",
  },
];

export const tableHeaders = [
  "Confidence",
  "Name",
  "RegNo",
  "Test",
  "Lab",
  "Exam",
  "Total",
  "Grade",
  "Remark",
];
