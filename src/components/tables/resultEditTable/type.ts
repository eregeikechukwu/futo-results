export type StatsData = {
  avgScore: number;
  passRate: number;
  gradeDistribution: Record<string, number>;
  totalStudents: number;
  passCount: number;
  failCount: number;
};
