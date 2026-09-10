"use client";

import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { AppIcon } from "@/components/AppIcon";
import type { SurgeryRecordListItem } from "@/lib/surgery-records.types";
import {
  formatDisplayValue,
  formatProductsSummary,
  formatSurgeryRecordDate,
} from "@/lib/surgery-records.utils";

type SurgeryRecordsTableProps = {
  records: SurgeryRecordListItem[];
  canUpdate: boolean;
  isLoading?: boolean;
  onEditRecord?: (record: SurgeryRecordListItem) => void;
};

function SurgeryRecordViewButton({
  record,
}: {
  record: SurgeryRecordListItem;
}) {
  const surgeon = formatDisplayValue(record.surgeon);
  const date = formatSurgeryRecordDate(record.surgeryDate);
  const ariaLabel =
    surgeon !== "—"
      ? `View surgery record for ${surgeon} on ${date}`
      : `View surgery record on ${date}`;

  return (
    <div className="group/view relative flex items-center justify-center">
      <Link
        href={`/surgery/${record.id}`}
        aria-label={ariaLabel}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-100/80 bg-emerald-50 text-emerald-600 transition-all duration-150 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 active:scale-95 active:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 focus-visible:ring-offset-1"
      >
        <AppIcon
          name="actionView"
          width={17}
          height={17}
          className="transition-transform duration-150 group-hover/view:scale-105"
        />
      </Link>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 z-20 -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/view:opacity-100 group-focus-within/view:opacity-100"
      >
        View details
      </span>
    </div>
  );
}

const columnHelper = createColumnHelper<SurgeryRecordListItem>();

function SurgeryTypeBadge({ value }: { value: "TKR" | "THR" }) {
  const isTkr = value === "TKR";

  return (
    <span
      className={
        isTkr
          ? "inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700"
          : "inline-flex rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700"
      }
    >
      {value}
    </span>
  );
}

export function SurgeryRecordsTable({
  records,
  canUpdate,
  isLoading = false,
  onEditRecord,
}: SurgeryRecordsTableProps) {
  const columns = useMemo(
    () => [
      columnHelper.display({
        id: "view",
        header: () => (
          <span className="inline-flex items-center justify-center text-slate-300">
            <AppIcon name="actionView" width={14} height={14} />
            <span className="sr-only">View</span>
          </span>
        ),
        cell: ({ row }) => <SurgeryRecordViewButton record={row.original} />,
      }),
      columnHelper.accessor("surgeryDate", {
        header: "Date",
        cell: ({ getValue }) => formatSurgeryRecordDate(getValue()),
      }),
      columnHelper.accessor("surgeon", {
        header: "Surgeon",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("hospital", {
        header: "Hospital",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("surgeryType", {
        header: "Type",
        cell: ({ getValue }) => <SurgeryTypeBadge value={getValue()} />,
      }),
      columnHelper.accessor("area", {
        header: "Area",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("assistedBy", {
        header: "Assistant",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("manager", {
        header: "Manager",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("brand", {
        header: "Brand",
        cell: ({ getValue }) => formatDisplayValue(getValue()),
      }),
      columnHelper.accessor("products", {
        header: "Products",
        cell: ({ getValue }) => (
          <span className="block max-w-[220px] truncate text-slate-600">
            {formatProductsSummary(getValue())}
          </span>
        ),
      }),
      ...(canUpdate
        ? [
            columnHelper.display({
              id: "actions",
              header: "Actions",
              cell: ({ row }) => (
                <button
                  type="button"
                  onClick={() => onEditRecord?.(row.original)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <AppIcon name="navReports" width={14} height={14} />
                  Edit
                </button>
              ),
            }),
          ]
        : []),
    ],
    [canUpdate, onEditRecord],
  );

  const table = useReactTable({
    data: records,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading && records.length === 0) {
    return (
      <div className="flex h-72 animate-pulse items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 text-slate-400">
          <AppIcon name="navSurgeries" width={24} height={24} />
          <span className="text-sm">Loading surgery records...</span>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white text-center">
        <AppIcon name="navSurgeries" width={28} height={28} className="text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          No surgery records found
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search or filters for this financial year.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto [transform:rotateX(180deg)]">
        <div className="[transform:rotateX(180deg)]">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      scope="col"
                      className={
                        header.column.id === "view"
                          ? "w-11 px-2 py-3 text-center"
                          : "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="group transition hover:bg-slate-50/80">
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={
                        cell.column.id === "view"
                          ? "w-11 px-2 py-3 text-center"
                          : "whitespace-nowrap px-4 py-3 text-slate-700"
                      }
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
