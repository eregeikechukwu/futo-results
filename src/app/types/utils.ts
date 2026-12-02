export interface NormalizedStudentsData {
  //   full_name: string | null;
  reg_number: string | null;
  email: string | null;
  //   claimed: boolean;
  created_by: string;
  admission_year: number;
  department_id: string;
}


export type SetBooleanState = React.Dispatch<React.SetStateAction<boolean>>