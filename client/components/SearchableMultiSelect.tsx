"use client";

import { ChevronDown, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type SearchableMultiSelectProps = {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  options: string[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

export function SearchableMultiSelect({
  label,
  values,
  onChange,
  options,
  placeholder = "Select products...",
  error,
  disabled = false,
}: SearchableMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) =>
      option.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }

    searchInputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const firstSelected = filteredOptions.findIndex((option) =>
      values.includes(option),
    );
    setHighlightedIndex(firstSelected >= 0 ? firstSelected : 0);
  }, [filteredOptions, open, query]);

  useEffect(() => {
    if (!open) {
      return;
    }

    optionRefs.current[highlightedIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [highlightedIndex, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  const toggleValue = (option: string) => {
    if (values.includes(option)) {
      onChange(values.filter((value) => value !== option));
      return;
    }

    onChange([...values, option]);
  };

  const clearAll = () => {
    onChange([]);
  };

  const moveHighlight = (delta: number) => {
    if (filteredOptions.length === 0) {
      return;
    }

    setHighlightedIndex((current) => {
      const next = current + delta;
      if (next < 0) {
        return filteredOptions.length - 1;
      }
      if (next >= filteredOptions.length) {
        return 0;
      }
      return next;
    });
  };

  const handleListKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveHighlight(1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(-1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setHighlightedIndex(Math.max(0, filteredOptions.length - 1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const highlighted = filteredOptions[highlightedIndex];
      if (highlighted) {
        toggleValue(highlighted);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  const selectedSummary =
    values.length === 0 ? placeholder : `${values.length} selected`;

  return (
    <div className="block">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        {values.length > 0 && !disabled ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-slate-500 transition hover:text-rose-600"
          >
            Clear
          </button>
        ) : null}
      </div>

      <div ref={containerRef} className="relative mt-1">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => !disabled && setOpen((current) => !current)}
          onKeyDown={(event) => {
            if (disabled) {
              return;
            }

            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
            }
          }}
          disabled={disabled}
          className={cn(
            "flex min-h-10 w-full items-center justify-between rounded-xl border bg-white px-3 py-2 text-left text-sm outline-none transition",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              : "border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100",
            values.length === 0 && "text-slate-400",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <span className="truncate">{selectedSummary}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-slate-400 transition",
              open && "rotate-180",
            )}
          />
        </button>

        {values.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {values.map((value) => (
              <span
                key={value}
                className="inline-flex max-w-full items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-800"
              >
                <span className="truncate">{value}</span>
                {!disabled ? (
                  <button
                    type="button"
                    onClick={() => toggleValue(value)}
                    className="rounded p-0.5 text-indigo-500 transition hover:bg-indigo-100 hover:text-indigo-700"
                    aria-label={`Remove ${value}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </span>
            ))}
          </div>
        ) : null}

        {open ? (
          <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="border-b border-slate-100 p-2">
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleListKeyDown}
                placeholder="Search products..."
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <ul
              role="listbox"
              aria-multiselectable="true"
              className="max-h-52 overflow-y-auto py-1"
              aria-label={label}
              onKeyDown={handleListKeyDown}
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-500">
                  No matches found
                </li>
              ) : (
                filteredOptions.map((option, index) => {
                  const isSelected = values.includes(option);
                  const isHighlighted = index === highlightedIndex;

                  return (
                    <li key={option}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        ref={(node) => {
                          optionRefs.current[index] = node;
                        }}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => toggleValue(option)}
                        className={cn(
                          "flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition",
                          isHighlighted && "bg-indigo-50",
                          isSelected && "bg-indigo-50/70",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] font-bold",
                            isSelected
                              ? "border-indigo-600 bg-indigo-600 text-white"
                              : "border-slate-300 bg-white text-transparent",
                          )}
                        >
                          ✓
                        </span>
                        <span
                          className={cn(
                            "text-slate-800",
                            isSelected && "font-medium text-indigo-700",
                          )}
                        >
                          {option}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        ) : null}
      </div>
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
