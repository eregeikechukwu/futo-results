import { SelectedOffering } from "@/app/types/advisor";
import { ClearTextFieldButton, Error as ErrorComponent } from "./common";
import { RefetchButton } from "./buttons";
import { LoadingMessage } from "./loaders/loaders";
import { ParsedResult } from "@/app/types/resultsUpload";

export function SelectCourse({
  course,
  courseOfferings,
  isPending,
  isDisabled,
  parsedJson,
  advisorOfferingsError,
  refetch,
  setCourse,
}: {
  course: SelectedOffering | null;
  courseOfferings: SelectedOffering[];
  isPending: boolean;
  isDisabled: boolean;
  parsedJson: ParsedResult[];
  advisorOfferingsError: Error;
  setCourse: React.Dispatch<React.SetStateAction<SelectedOffering | null>>;
  refetch?: () => void;
}) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const code = e.target.value;

    const offering = courseOfferings.find(
      (o) => o.courses.course_code === code,
    );

    if (offering) {
      setCourse(offering);
    } else {
      setCourse(null);
    }
  }

  return (
    <div className="relative flex gap-4">
      <div className="modal-field">
        <input
          className="modal-input"
          list="courseList"
          disabled={isDisabled || parsedJson?.length > 0}
          placeholder="Select a course"
          onChange={handleChange}
        />

        {/* CLear field button */}
        <ClearTextFieldButton
          disabled={isDisabled || parsedJson?.length > 0}
          onClickClear={() => setCourse(null)}
          value={course?.courses.course_code}
        />
      </div>

      {isPending ? (
        <LoadingMessage />
      ) : !advisorOfferingsError ? (
        <datalist id="courseList">
          {courseOfferings.map((offering) => (
            <option key={offering.id} value={offering.courses.course_code}>
              {offering.courses.course_code}
            </option>
          ))}
        </datalist>
      ) : (
        <ErrorComponent>Failed to load courses</ErrorComponent>
      )}
      {/* Refetch */}
      {advisorOfferingsError && refetch && <RefetchButton refetch={refetch} />}
    </div>
  );
}
