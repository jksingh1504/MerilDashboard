"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type SearchableSelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  allowClear?: boolean;
};

export function SearchableSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select...",
  error,
  disabled = false,
  allowClear = true,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const listItems = useMemo(() => {
    const items: Array<{ value: string; label: string }> = [];

    if (allowClear) {
      items.push({ value: "", label: placeholder });
    }

    const normalizedQuery = query.trim().toLowerCase();
    const matches = normalizedQuery
      ? options.filter((option) =>
          option.toLowerCase().includes(normalizedQuery),
        )
      : options;

    matches.forEach((option) => {
      items.push({ value: option, label: option });
    });

    return items;
  }, [allowClear, options, placeholder, query]);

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

    const selectedIndex = listItems.findIndex((item) => item.value === value);
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [listItems, open, value]);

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

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  const moveHighlight = (delta: number) => {
    if (listItems.length === 0) {
      return;
    }

    setHighlightedIndex((current) => {
      const next = current + delta;
      if (next < 0) {
        return listItems.length - 1;
      }
      if (next >= listItems.length) {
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
      setHighlightedIndex(Math.max(0, listItems.length - 1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const highlighted = listItems[highlightedIndex];
      if (highlighted) {
        handleSelect(highlighted.value);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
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
            "flex h-10 w-full items-center justify-between rounded-xl border bg-white px-3 text-left text-sm outline-none transition",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              : "border-slate-200 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100",
            !value && "text-slate-400",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <span className="truncate">{value || placeholder}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-slate-400 transition",
              open && "rotate-180",
            )}
          />
        </button>

        {open ? (
          <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="border-b border-slate-100 p-2">
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleListKeyDown}
                placeholder="Search..."
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <ul
              role="listbox"
              className="max-h-52 overflow-y-auto py-1"
              aria-label={label}
              onKeyDown={handleListKeyDown}
            >
              {listItems.length === 0 ? (
                <li className="px-3 py-2 text-sm text-slate-500">
                  No matches found
                </li>
              ) : (
                listItems.map((item, index) => {
                  const isSelected = item.value === value;
                  const isHighlighted = index === highlightedIndex;
                  const isPlaceholder = item.value === "";

                  return (
                    <li key={item.value || "__clear__"}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        ref={(node) => {
                          optionRefs.current[index] = node;
                        }}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onClick={() => handleSelect(item.value)}
                        className={cn(
                          "w-full px-3 py-2 text-left text-sm transition",
                          isPlaceholder ? "text-slate-500" : "text-slate-800",
                          isHighlighted && "bg-indigo-50",
                          isSelected && "font-medium text-indigo-700",
                        )}
                      >
                        {item.label}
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
    </label>
  );
}
