"use client";

import { Button, buttonVariants } from "@un-eosg/ui/components/button";
import { SearchInput } from "@un-eosg/ui/components/search-input";
import { Expand, FileText, Shrink } from "lucide-react";
import { filterControls } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { ShowControl } from "./Filters";
import { FILTER_KEYS, type FilterKey, type Show } from "@/lib/filters";

interface FilterControlsProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchEnter?: () => void;
  onReset: () => void;
  show: Show;
  onShowChange: (show: Show) => void;
  onFilterPreview: (key: FilterKey | null) => void;
  allExpanded?: boolean;
  onToggleExpandAll: () => void;
}

export default function FilterControls({
  searchQuery,
  onSearchChange,
  onSearchEnter,
  onReset,
  show,
  onShowChange,
  onFilterPreview,
  allExpanded,
  onToggleExpandAll,
}: FilterControlsProps) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      searchRef.current?.focus();
    }
  }, []);

  return (
    <div className={filterControls.bar} data-controls-bar="">
      {/* The row is built from @un-eosg/ui controls, which keep their
          focus-visible rings (globals.css) */}
      <div className={filterControls.inner}>
        {/* Search — primary, takes all available space; its clear button
            empties the field (Escape too) */}
        <div className="min-w-0 flex-1 lg:max-w-sm">
          <SearchInput
            ref={searchRef}
            id="entity-search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
              if (e.key === "Escape" && searchQuery) {
                e.preventDefault();
                onReset();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === "Enter" && onSearchEnter) onSearchEnter();
            }}
            showClear
            onClear={() => {
              onReset();
              searchRef.current?.focus();
            }}
            placeholder="Search for UN entities..."
            aria-label="Search for UN entities by keyword"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            className={filterControls.search}
          />
        </div>

        {/* Expand all — secondary, icon-only below 1024 px */}
        <Button
          variant="outline"
          size="lg"
          onClick={onToggleExpandAll}
          aria-pressed={allExpanded === true}
          className={cn(
            filterControls.button,
            allExpanded === true && filterControls.buttonActive,
          )}
          aria-label={
            allExpanded === true
              ? "Collapse all sections"
              : "Expand all sections"
          }
        >
          {allExpanded === true ? <Shrink /> : <Expand />}
          <span className="hidden lg:inline">
            {allExpanded === true ? "Collapse all" : "Expand all"}
          </span>
        </Button>

        {/* View control (extended profile only) — a row of its own under
            the search field below 1024 px */}
        {FILTER_KEYS.length > 0 && (
          <div className={filterControls.filters}>
            <ShowControl
              show={show}
              onShowChange={onShowChange}
              onPreview={onFilterPreview}
            />
          </div>
        )}

        {/* PDF Version link — at the end of the row */}
        <a
          href="https://www.un.org/delegate/page/un-system-chart"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            filterControls.button,
            "ms-auto",
          )}
          aria-label="View PDF version of the UN System Chart"
        >
          <FileText />
          <span className="hidden lg:inline">See PDF version →</span>
        </a>
      </div>
    </div>
  );
}
