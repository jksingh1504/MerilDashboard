"use client";

import type { MasterDataProductSlot } from "@/lib/master-data.types";

type MasterDataProductViewModalProps = {
  open: boolean;
  slot: MasterDataProductSlot | null;
  onClose: () => void;
};

export function MasterDataProductViewModal({
  open,
  slot,
  onClose,
}: MasterDataProductViewModalProps) {
  if (!open || !slot) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="flex w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-lg font-bold text-slate-900">{slot.slot}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {slot.entries.length} entries · view only
          </p>
        </div>

        <div className="max-h-[min(70vh,520px)] overflow-y-auto px-5 py-4">
          {slot.entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No entries in this slot.
            </p>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-800 marker:font-medium marker:text-slate-500">
                {slot.entries.map((entry, index) => (
                  <li key={`${entry.value}-${index}`} className="pl-1">
                    {entry.value}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
