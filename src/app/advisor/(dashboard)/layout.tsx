import AdvisorDashboardShell from "@/components/shells/advisorDashboardShell";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Advisor Dashboard",
  description: "Advisor Dashboard - for managing students, courses, and more.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdvisorMainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdvisorDashboardShell>{children}</AdvisorDashboardShell>;
}
