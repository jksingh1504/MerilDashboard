"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SearchableSelect } from "@/components/SearchableSelect";
import { SearchableMultiSelect } from "@/components/SearchableMultiSelect";
import type { MasterDataDocument } from "@/lib/master-data.types";
import {
  getDefaultSalesEntryValues,
  PRODUCT_FIELD_NAMES,
  salesEntrySchema,
  type SalesEntryFormValues,
} from "@/lib/validations/sales-entry.schema";

type SalesEntryFormProps = {
  masterData: MasterDataDocument;
  isSubmitting?: boolean;
  onReview: (values: SalesEntryFormValues) => void;
  defaultValues?: SalesEntryFormValues;
  variant?: "page" | "embedded";
  submitLabel?: string;
  resetLabel?: string;
  showReset?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
};

type ProductFieldName = (typeof PRODUCT_FIELD_NAMES)[number];

type SelectFieldName = Exclude<
  keyof SalesEntryFormValues,
  "surgeryDate" | "surgeryType" | ProductFieldName
>;

function SearchableSelectField({
  label,
  name,
  control,
  options,
  error,
  placeholder = "Select...",
  allowClear = true,
}: {
  label: string;
  name: SelectFieldName;
  control: ReturnType<typeof useForm<SalesEntryFormValues>>["control"];
  options: string[];
  error?: string;
  placeholder?: string;
  allowClear?: boolean;
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <SearchableSelect
          label={label}
          value={field.value ?? ""}
          onChange={field.onChange}
          options={options}
          placeholder={placeholder}
          error={error}
          allowClear={allowClear}
        />
      )}
    />
  );
}

export function SalesEntryForm({
  masterData,
  isSubmitting = false,
  onReview,
  defaultValues,
  variant = "page",
  submitLabel = "Review & submit",
  resetLabel = "Reset",
  showReset = true,
  onCancel,
  cancelLabel = "Cancel",
}: SalesEntryFormProps) {
  const initialValues = defaultValues ?? getDefaultSalesEntryValues();
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SalesEntryFormValues>({
    resolver: zodResolver(salesEntrySchema),
    defaultValues: initialValues,
  });

  const areaOptions = masterData.areas.map((area) => area.name);
  const productOptionsBySlot = masterData.products.map((slot) =>
    slot.entries.map((entry) => entry.value),
  );

  const formClassName =
    variant === "page"
      ? "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      : "flex min-h-0 flex-1 flex-col";

  return (
    <form
      onSubmit={handleSubmit(onReview)}
      className={formClassName}
    >
      <div
        className={
          variant === "embedded"
            ? "min-h-0 flex-1 overflow-y-auto px-5 py-4"
            : undefined
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Sale date</span>
            <input
              type="date"
              {...register("surgeryDate")}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.surgeryDate ? (
              <p className="mt-1 text-xs text-rose-600">{errors.surgeryDate.message}</p>
            ) : null}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Sale type</span>
            <select
              {...register("surgeryType")}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            >
              {masterData.surgeryTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.surgeryType ? (
              <p className="mt-1 text-xs text-rose-600">{errors.surgeryType.message}</p>
            ) : null}
          </label>

          <SearchableSelectField
            label="Area"
            name="area"
            control={control}
            options={areaOptions}
            error={errors.area?.message}
            placeholder="Select area"
            allowClear={false}
          />

          <SearchableSelectField
            label="Surgeon"
            name="surgeon"
            control={control}
            options={masterData.surgeons}
            error={errors.surgeon?.message}
          />

          <SearchableSelectField
            label="Hospital"
            name="hospital"
            control={control}
            options={masterData.hospitals}
            error={errors.hospital?.message}
          />

          <SearchableSelectField
            label="Assisted by"
            name="assistedBy"
            control={control}
            options={masterData.assistedBy}
            error={errors.assistedBy?.message}
          />

          <SearchableSelectField
            label="Distributor"
            name="distributor"
            control={control}
            options={masterData.distributors}
            error={errors.distributor?.message}
          />

          <SearchableSelectField
            label="Manager"
            name="manager"
            control={control}
            options={masterData.managers}
            error={errors.manager?.message}
          />

          <SearchableSelectField
            label="Brand"
            name="brand"
            control={control}
            options={masterData.brands}
            error={errors.brand?.message}
          />
        </div>

        <div className="mt-6 border-t border-slate-200 pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Products
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Select one or more products for each category. Empty categories are
            allowed.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {PRODUCT_FIELD_NAMES.map((fieldName, index) => (
              <Controller
                key={fieldName}
                name={fieldName}
                control={control}
                render={({ field }) => (
                  <SearchableMultiSelect
                    label={`Product ${index + 1}`}
                    values={field.value ?? []}
                    onChange={field.onChange}
                    options={productOptionsBySlot[index] ?? []}
                    error={errors[fieldName]?.message}
                  />
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        className={
          variant === "embedded"
            ? "flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4"
            : "mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4"
        }
      >
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
        ) : null}
        {showReset ? (
          <button
            type="button"
            onClick={() => reset(initialValues)}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            {resetLabel}
          </button>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
