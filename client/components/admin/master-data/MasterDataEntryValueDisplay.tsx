"use client";

import type { MasterDataEntryValue } from "@/lib/master-data.types";

type MasterDataEntryValueDisplayProps = {
  value: MasterDataEntryValue;
};

export function MasterDataEntryValueDisplay({
  value,
}: MasterDataEntryValueDisplayProps) {
  if (typeof value === "string") {
    return value;
  }

  if ("code" in value && "label" in value) {
    return `${value.code} (${value.label})`;
  }

  if ("slot" in value) {
    return `${value.slot} · ${value.entries.length} entries`;
  }

  return (
    <>
      {value.name}
      {value.location ? (
        <span className="font-normal text-blue-600"> ({value.location})</span>
      ) : null}
    </>
  );
}
