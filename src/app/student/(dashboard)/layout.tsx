import { StudentsDashboardShell } from "@/components/shells/studentsDashboardShell";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Students Dashboard",
  description: "Students Dashboard - for  viewing results and more.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StudentsMainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // async function changeName() {
  //   const { error } = await supabase.auth.updateUser({
  //     email: "eregeikechukwu+student2@gmail.com",
  //     data: {
  //       email: "eregeikechukwu+student2@gmail.com",
  //       full_name: "Dikko Chinedu Oladapo",
  //     },
  //   });
  //   if (error) console.error(error);
  // }

  return <StudentsDashboardShell>{children}</StudentsDashboardShell>;
}
