import { SetBooleanState } from "@/app/types/utils";
import { CustomBtn } from "@/components/secondary/buttons";

export function Heading({
  mode,
  setCancelConfirmationOpen,
  toggleModal,
  handleSubmitCallback
}: {
  mode: string;
  setCancelConfirmationOpen: SetBooleanState;
  toggleModal: () => void;
  handleSubmitCallback: () => void
}) {
  return (
    <div className="flex justify-between ">
      {/* Heading */}
      <div>
        <h2 className="text-medium">{mode} Extraction Preview</h2>
        <h3 className="text-(--color-text-link)">
          Review and edit extracted data before saving
        </h3>
      </div>

      {/* Buttons */}
      <div>
        <CustomBtn
          onClick={() => setCancelConfirmationOpen(true)}
          className="border-[#d1d5db] border text-(--color-text-link) bg-white"
        >
          Cancel
        </CustomBtn>
        <CustomBtn
          onClick={toggleModal}
          className="border-[#d1d5db] border text-(--color-text-link) ml-12"
        >
          Type in result
        </CustomBtn>
        <CustomBtn
          onClick={() => handleSubmitCallback()}
          className="text-white font-medium bg-[#9333ea] ml-12"
        >
          Approve & save results
        </CustomBtn>
      </div>
    </div>
  );
}
