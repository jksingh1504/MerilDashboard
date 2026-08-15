"use client";

import { useEffect, useRef, useState } from "react";
import type {
  MasterDataCategory,
  MasterDataEntryValue,
} from "@/lib/master-data.types";

type MasterDataEditModalProps = {
  open: boolean;
  category: MasterDataCategory;
  onClose: () => void;
  onSubmit: (value: MasterDataEntryValue) => void;
};

type ProductEntryRow = {
  id: string;
  value: string;
};

const PRODUCT_SLOTS = Array.from({ length: 10 }, (_, index) => `Product ${index + 1}`);

function getEmptyFormState(category: MasterDataCategory): Record<string, string> {
  switch (category.kind) {
    case "area":
      return { name: "", location: "" };
    case "financialYear":
      return { code: "", label: "" };
    case "productSlot":
      return { slot: "Product 1" };
    default:
      return { value: "" };
  }
}

function createProductEntryRow(value = ""): ProductEntryRow {
  return {
    id: `entry-new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    value,
  };
}

export function MasterDataEditModal({
  open,
  category,
  onClose,
  onSubmit,
}: MasterDataEditModalProps) {
  const [formState, setFormState] = useState<Record<string, string>>({});
  const [productEntryRows, setProductEntryRows] = useState<ProductEntryRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const productEntriesListRef = useRef<HTMLDivElement>(null);
  const shouldScrollToLatestEntryRef = useRef(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setFormState(getEmptyFormState(category));
    setProductEntryRows(
      category.kind === "productSlot" ? [createProductEntryRow()] : [],
    );
    setError(null);
  }, [open, category]);

  useEffect(() => {
    if (!shouldScrollToLatestEntryRef.current || !productEntriesListRef.current) {
      return;
    }

    shouldScrollToLatestEntryRef.current = false;
    productEntriesListRef.current.scrollTo({
      top: productEntriesListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [productEntryRows]);

  if (!open) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    let nextValue: MasterDataEntryValue;

    if (category.kind === "string") {
      const value = formState.value?.trim() ?? "";
      if (!value) {
        setError("Value is required.");
        return;
      }
      nextValue = value;
    } else if (category.kind === "area") {
      const name = formState.name?.trim() ?? "";
      if (!name) {
        setError("Area name is required.");
        return;
      }
      nextValue = {
        name,
        location: formState.location?.trim() ?? "",
      };
    } else if (category.kind === "financialYear") {
      const code = formState.code?.trim().toUpperCase() ?? "";
      const label = formState.label?.trim() ?? "";
      if (!code || !label) {
        setError("Both FY code and label are required.");
        return;
      }
      nextValue = { code, label };
    } else if (category.kind === "productSlot") {
      const slot = formState.slot?.trim() ?? "";
      const values = productEntryRows
        .map((row) => row.value.trim())
        .filter((value) => value !== "");

      if (!slot) {
        setError("Product slot is required.");
        return;
      }

      if (values.length === 0) {
        setError("Add at least one new product entry.");
        return;
      }

      nextValue = {
        slot,
        entries: values.map((value) => ({ value })),
      };
    } else {
      setError("This category cannot be changed from the admin panel.");
      return;
    }

    onSubmit(nextValue);
  };

  const updateProductEntryValue = (rowId: string, value: string) => {
    setProductEntryRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, value } : row)),
    );
  };

  const addProductEntry = () => {
    shouldScrollToLatestEntryRef.current = true;
    setProductEntryRows((current) => [...current, createProductEntryRow()]);
  };

  const removeProductEntry = (rowId: string) => {
    setProductEntryRows((current) => {
      if (current.length === 1) {
        return current;
      }

      return current.filter((row) => row.id !== rowId);
    });
  };

  const modalWidth =
    category.kind === "productSlot" ? "max-w-2xl" : "max-w-lg";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${modalWidth} rounded-2xl bg-white shadow-xl`}
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-bold text-slate-900">
            {category.kind === "productSlot"
              ? "Add product entries"
              : `Add ${category.label.slice(0, -1) || category.label}`}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{category.description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          {category.kind === "string" ? (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Value</span>
              <input
                value={formState.value ?? ""}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    value: event.target.value,
                  }))
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          ) : null}

          {category.kind === "area" ? (
            <>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Area name</span>
                <input
                  value={formState.name ?? ""}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Location</span>
                <input
                  value={formState.location ?? ""}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      location: event.target.value,
                    }))
                  }
                  placeholder="City, Chhattisgarh"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            </>
          ) : null}

          {category.kind === "financialYear" ? (
            <>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">FY code</span>
                <input
                  value={formState.code ?? ""}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      code: event.target.value,
                    }))
                  }
                  placeholder="FY26-27"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Label</span>
                <input
                  value={formState.label ?? ""}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      label: event.target.value,
                    }))
                  }
                  placeholder="2026-2027"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            </>
          ) : null}

          {category.kind === "productSlot" ? (
            <>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Product slot</span>
                <select
                  value={formState.slot ?? "Product 1"}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      slot: event.target.value,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                >
                  {PRODUCT_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>

              <div className="block">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-700">
                    New entries
                  </span>
                  <button
                    type="button"
                    onClick={addProductEntry}
                    className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    Add entry
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Existing entries stay unchanged. Only new values will be added.
                </p>

                <div
                  ref={productEntriesListRef}
                  className="mt-3 max-h-80 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3"
                >
                  {productEntryRows.map((row, index) => (
                    <div
                      key={row.id}
                      className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2"
                    >
                      <span className="w-6 shrink-0 text-right text-xs font-medium text-slate-400">
                        {index + 1}.
                      </span>
                      <input
                        value={row.value}
                        onChange={(event) =>
                          updateProductEntryValue(row.id, event.target.value)
                        }
                        placeholder='e.g. Shell --'
                        className="h-9 min-w-0 flex-1 rounded-lg border border-emerald-200 bg-emerald-100/70 px-3 text-sm text-emerald-950 outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100"
                      />
                      <button
                        type="button"
                        onClick={() => removeProductEntry(row.id)}
                        disabled={productEntryRows.length === 1}
                        className="inline-flex h-9 shrink-0 items-center rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Continue to review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
