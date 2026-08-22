import type { SurgeryProductSlot } from "@/lib/sales-entry.types";

export function formatSurgeryRecordDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return value;
  }

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatProductsSummary(products: SurgeryProductSlot[]) {
  const values = products.flatMap((slot) =>
    slot.entries.map((entry) => entry.value).filter(Boolean),
  );

  if (values.length === 0) {
    return "—";
  }

  if (values.length <= 2) {
    return values.join(", ");
  }

  return `${values.slice(0, 2).join(", ")} +${values.length - 2} more`;
}

export function formatDisplayValue(value: string | undefined) {
  const text = value?.trim();
  return text ? text : "—";
}
