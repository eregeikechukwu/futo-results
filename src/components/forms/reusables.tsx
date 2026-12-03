"use client";

import React from "react";
import { useFormContext } from "react-hook-form";
import { Label } from "../modals/reUsables";
import {
  CourseData,
  type TextFieldProps,
  SelectFieldProps,
  SelectOptions,
} from "@/app/types/advisor";
import { ClearTextFieldButton, Error, ModalForm } from "../secondary/common";
import {
  formatSessionInput,
  semesterOptions,
  unitsOptions,
} from "@/utils/systemUtils";
import { AddedResult } from "@/app/types/resultsUpload";
import { X } from "lucide-react";

export function TextFieldResult({
  name,
  label,
  required,
  type = "text",
  id,
  onChange,
  placeholder,
  pattern,
  inputMode,
  maxLength = 100,
}: TextFieldProps) {
  const { register, formState, setValue, watch } =
    useFormContext<AddedResult>();
  const error = formState.errors[name as keyof AddedResult]?.message as
    | string
    | undefined;

  const value = watch(name as keyof AddedResult) || "";

  return (
    <div className="modal-field">
      {label && <Label htmlFor={id ?? String(name)}>{label}</Label>}

      <input
        id={id ?? String(name)}
        {...register(name as keyof AddedResult, { required })}
        type={type}
        value={value}
        pattern={pattern}
        inputMode={inputMode}
        maxLength={maxLength}
        onChange={(e) => {
          let val: string | number = e.target.value;
          if (onChange) val = onChange(val) ?? val;
          if (type === "number") val = Number(val);
          // console.log(val);
          setValue(name as keyof AddedResult, val);
        }}
        placeholder={placeholder}
        aria-invalid={!!error}
      />
      {!!error && <Error>{error}</Error>}
    </div>
  );
}

export function TextField({
  name,
  label,
  required,
  type = "text",
  id,
  onChange,
  placeholder,
  readOnly = false,
}: TextFieldProps) {
  const { register, formState, setValue, watch } = useFormContext<CourseData>();
  const error = formState.errors[name as keyof CourseData]?.message as
    | string
    | undefined;

  const value = watch(name as keyof CourseData) || "";

  return (
    <div className="modal-field">
      {label && <Label htmlFor={id ?? String(name)}>{label}</Label>}

      <div>
        <input
          id={id ?? String(name)}
          {...register(name as keyof CourseData, { required })}
          type={type}
          value={value}
          onChange={(e) => {
            let val: string | number = e.target.value;
            if (onChange) val = onChange(val) ?? val;
            setValue(name as keyof CourseData, String(val));
          }}
          placeholder={placeholder}
          aria-invalid={!!error}
          readOnly={readOnly}
          className={readOnly ? "readonly-input" : ""}
        />

        {/* CLear field button */}
        <ClearTextFieldButton
          value={value}
          onClickClear={() => setValue(name as keyof CourseData, "")}
          shouldShow={!readOnly && value !== ""}
        />
      </div>
      {!!error && <Error>{error}</Error>}
    </div>
  );
}

export function SelectField({
  name,
  options,
  label,
  required = false,
  id,
  numeric,
}: SelectFieldProps) {
  const { register, formState } = useFormContext<CourseData>();
  const error = formState.errors[name as keyof CourseData]?.message as
    | string
    | undefined;

  return (
    <div className="modal-field">
      {label && <Label htmlFor={id ?? String(name)}>{label}</Label>}
      <select
        id={id ?? String(name)}
        // onChange={(e) => {
        //   console.log(typeof e.target.value);
        // }}
        // required={required}
        {...register(name as keyof CourseData, { required })}
        aria-invalid={!!error}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <Error>{error}</Error>}
    </div>
  );
}

// Select fiels that works better with react-hook-form, especially for numeric values
export function SelectField2({
  name,
  options,
  label,
  required = false,
  id,
  numeric,
}: SelectFieldProps) {
  const { register, formState } = useFormContext<CourseData>();
  const error = formState.errors[name as keyof CourseData]?.message as
    | string
    | undefined;

  return (
    <div className="modal-field">
      {label && <Label htmlFor={id ?? String(name)}>{label}</Label>}
      <select
        id={id ?? String(name)}
        {...register(name as keyof CourseData, {
          setValueAs: numeric ? (v) => Number(v) : undefined,
          required,
        })}
        aria-invalid={!!error}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <Error>{error}</Error>}
    </div>
  );
}

export function AdvisorCourseFields({
  termOptions = semesterOptions,
  loading = true,
  error,
  readOnly = false,
}: {
  termOptions?: SelectOptions[];
  loading?: boolean;
  error?: Error;
  readOnly?: boolean;
}) {
  return (
    <ModalForm>
      {/*abeg o names must match your schema keys exactly */}
      <TextField
        name="courseCode"
        label="Course code"
        readOnly={readOnly}
        required
        placeholder="eg. GST101"
      />
      <TextField
        name="courseTitle"
        label="Course title"
        readOnly={readOnly}
        required
        placeholder="eg. General Studies"
      />
      <SelectField
        name="unit"
        label="Credit Units"
        options={unitsOptions}
        // If your SelectField needs to register with valueAsNumber,
        // it can accept a prop like numeric={true} and call register(name, { valueAsNumber: true })
      />
      {loading ? (
        <p>Loading terms...</p>
      ) : error ? (
        <Error>Error loading terms: {error.message}</Error>
      ) : (
        <SelectField name="term" label="Term" options={termOptions} />
      )}
    </ModalForm>
  );
}

export function Form({
  children,
  onSubmit,
}: {
  children: React.ReactNode;
  onSubmit?: () => void;
}) {
  const submit = onSubmit
    ? (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
      }
    : undefined;

  return (
    <form
      onSubmit={(e) => submit && submit(e)}
      className="flex flex-col h-full gap-16"
    >
      {children}
    </form>
  );
}
