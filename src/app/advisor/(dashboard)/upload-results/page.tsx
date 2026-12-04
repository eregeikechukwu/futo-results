"use client";

import { useWarnBeforeUnload } from "@/app/hooks/useWarnBeforeUnload";
import { AdvisorStudent, SelectedOffering } from "@/app/types/advisor";
import { ParsedResult } from "@/app/types/resultsUpload";
import { useAdvisorUploadFileSelect } from "@/components/pages/AdvisorUploadFileSelect";
import { DashboardContainer } from "@/components/secondary/common";
import { Header } from "@/components/secondary/header";
import { SelectCourse } from "@/components/secondary/helpers";
import { RecentlyUploadedResults } from "@/components/secondary/RecentlyUploadedResults";
import { useAuth } from "@/contexts/AuthContext";
import { useAdvisorOfferings } from "@/lib/hooks/useAdvisorCourses";
import { useEffect, useState, useCallback } from "react";
import { InfoCard } from "@/components/utilities";
import { handleDownloadTemplate } from "@/helpers/resultEdit";
import { ResultEditTable } from "@/components/tables/resultEditTable";

export default function UploadResult() {
  const [parsedJson, setParsedJson] = useState<ParsedResult[]>([]);
  const [studentsData, setStudentsData] = useState<AdvisorStudent[] | null>(
    null,
  );
  const [course, setCourse] = useState<SelectedOffering | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { FileSelectComponent, mode } = useAdvisorUploadFileSelect(
    setParsedJson,
    setStudentsData,
    course?.id || "",
  );
  const { advisorData } = useAuth();

  // Fetch course offerings
  const {
    data: courseOfferings,
    error: advisorOfferingsError,
    isPending,
    refetch,
  } = useAdvisorOfferings(advisorData?.id || "");

  useEffect(() => {
    if (!parsedJson?.length) return;
    setIsEditing(true);
  }, [parsedJson]);

  //Warn user before leaving before editing is complete
  useWarnBeforeUnload(isEditing);

  console.log(parsedJson, "parsedJson");

  const closeEditting = useCallback(() => {
    setIsEditing(false);
    setParsedJson([]);
  }, [isEditing]);

  return (
    <DashboardContainer>
      {/* Header */}
      <Header
        heading="Upload Results"
        subHeading="Upload student results via Excel spreadsheet or scanned documents"
        button="Excel template"
        icon="Download"
        onClick={() => handleDownloadTemplate()}
        extraComponent={
          <SelectCourse
            course={course}
            parsedJson={parsedJson}
            setCourse={setCourse}
            courseOfferings={courseOfferings as SelectedOffering[]}
            isPending={isPending}
            refetch={refetch}
            isDisabled={isEditing}
            advisorOfferingsError={advisorOfferingsError as Error}
          />
        }
      />

      {courseOfferings?.length !== 0 && !course && (
        <InfoCard type="info" heading={"Guide"}>
          {
            " Select a course to upload results for \nIf you dont have the excel file format, download the template\nUpload the Excel or OCR file and wait for the upload to complete"
          }
        </InfoCard>
      )}

      {courseOfferings?.length === 0 && (
        <InfoCard type="warning" heading="No course found">
          You don&apos;t have any course to upload results for <br />
          Go to the courses page to add new courses
        </InfoCard>
      )}

      {/* Upload results through OCR or Excel */}
      {!isEditing && course && FileSelectComponent}

      {/* Table edit component */}
      {isEditing && course && (
        <ResultEditTable
          courseOfferingId={course?.id}
          courseCode={course.courses.course_code}
          mode={mode}
          studentsData={studentsData}
          parsedJson={parsedJson}
          closeEditting={closeEditting}
          setParsedJson={setParsedJson}
        />
      )}

      {/* RecentlyUploadedResults  */}
      {!isEditing && (
        <RecentlyUploadedResults
          setIsEditing={setIsEditing}
          setParsedJson={setParsedJson}
        />
      )}
    </DashboardContainer>
  );
}
