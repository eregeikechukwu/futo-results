import { StatsData } from "../type";

export function QuickStatsPanel({ statsData, hasErrors, errorCount }: {
    statsData: StatsData;
    hasErrors: boolean;
    errorCount: number
}) {
  return (
    <div className="grid grid-cols-4 gap-4 bg-gray-50 p-4 rounded-lg">
      <div className="bg-white p-3 rounded border border-gray-200">
        <p className="text-xs text-gray-600">Total Students</p>
        <p className="text-xl font-bold">{statsData.totalStudents}</p>
      </div>
      <div className="bg-white p-3 rounded border border-gray-200">
        <p className="text-xs text-gray-600">Average Score</p>
        <p className="text-xl font-bold">{statsData.avgScore}</p>
      </div>
      <div className="bg-white p-3 rounded border border-gray-200">
        <p className="text-xs text-gray-600">Pass Rate</p>
        <p className="text-xl font-bold text-green-600">
          {statsData.passRate}%
        </p>
      </div>
      <div className="bg-white p-3 rounded border border-gray-200">
        <p className="text-xs text-gray-600">Data Quality</p>
        <p
          className={`text-xl font-bold ${
            hasErrors ? "text-red-600" : "text-green-600"
          }`}
        >
          {hasErrors ? `${errorCount} errors` : "✓ Valid"}
        </p>
      </div>
    </div>
  );
}
