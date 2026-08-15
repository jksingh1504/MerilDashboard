import type {
  MasterDataCategory,
  MasterDataCategoryId,
  MasterDataDocument,
  MasterDataEntryValue,
} from "@/lib/master-data.types";

export const MASTER_DATA_CATEGORIES: MasterDataCategory[] = [
  {
    id: "surgeons",
    label: "Surgeons",
    description: "Surgeon names used across surgery records",
    kind: "string",
  },
  {
    id: "hospitals",
    label: "Hospitals",
    description: "Hospital and clinic names",
    kind: "string",
  },
  {
    id: "areas",
    label: "Areas",
    description: "Sales areas with optional map location",
    kind: "area",
  },
  {
    id: "distributors",
    label: "Distributors",
    description: "Distributor companies",
    kind: "string",
  },
  {
    id: "managers",
    label: "Managers",
    description: "Regional manager names",
    kind: "string",
  },
  {
    id: "assistedBy",
    label: "Assisted By",
    description: "Field staff assisting surgeries",
    kind: "string",
  },
  {
    id: "brands",
    label: "Brands",
    description: "Product brand names",
    kind: "string",
  },
  {
    id: "products",
    label: "Products",
    description: "Add new dropdown values to Product 1 through Product 10",
    kind: "productSlot",
  },
  {
    id: "financialYears",
    label: "Financial Years",
    description: "FY codes and display labels. Future FY entries can be deleted.",
    kind: "financialYear",
  },
  {
    id: "quarters",
    label: "Quarters",
    description: "Quarter values (Q1–Q4)",
    kind: "string",
  },
];

export function getCategoryById(id: MasterDataCategoryId) {
  return MASTER_DATA_CATEGORIES.find((category) => category.id === id);
}

export function getCategoryEntries(
  data: MasterDataDocument,
  categoryId: MasterDataCategoryId,
): MasterDataEntryValue[] {
  return data[categoryId] as MasterDataEntryValue[];
}

export function formatEntryValue(value: MasterDataEntryValue) {
  if (typeof value === "string") {
    return value;
  }

  if ("code" in value && "label" in value) {
    return `${value.code} (${value.label})`;
  }

  if ("slot" in value) {
    return `${value.slot} · ${value.entries.length} entries`;
  }

  return `${value.name}${value.location ? ` (${value.location})` : ""}`;
}

export function entriesMatch(
  left: MasterDataEntryValue,
  right: MasterDataEntryValue,
) {
  return JSON.stringify(left) === JSON.stringify(right);
}
