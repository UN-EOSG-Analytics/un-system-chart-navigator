"use client";

import {
  featureFlags,
  footnoteDefinitions,
  methodologyLink,
  methodologyNote,
} from "@/lib/constants";
import meta from "../../public/un-entities-meta.json";
import {
  Check,
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Link,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FurtherResources from "./FurtherResources";
import { Toast } from "./Toast";
import { LayoutFollower } from "./MotionProvider";

// Parse at local midnight (not bare "YYYY-MM-DD", which is UTC) so the rendered
// calendar date is identical for every user worldwide.
const lastUpdated = new Date(
  meta.last_updated + "T00:00:00",
).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

// The PDF-entities version links the filtered copies written by
// scripts/generate-pdf-data.js (no Excel copy), so the downloads hold exactly
// the entries the chart shows.
const dataDir = featureFlags.pdfEntitiesOnly ? "/pdf-entities" : "";

export default function DataDownloadBar() {
  const [showDownloadOptions, setShowDownloadOptions] =
    useState<boolean>(false);
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [showCopiedToast, setShowCopiedToast] = useState<boolean>(false);
  const [showDownloadToast, setShowDownloadToast] = useState<boolean>(false);
  const [downloadedFormat, setDownloadedFormat] = useState<string>("");
  const [notesExpanded, setNotesExpanded] = useState<boolean>(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        downloadRef.current &&
        !downloadRef.current.contains(event.target as Node)
      ) {
        setShowDownloadOptions(false);
      }
    };

    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowDownloadOptions(false);
      }
    };

    if (showDownloadOptions) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [showDownloadOptions]);

  const handleCopyLink = (format: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedFormat(format);
    setShowCopiedToast(true);

    // Reset after animation
    setTimeout(() => {
      setCopiedFormat(null);
    }, 2000);

    setTimeout(() => {
      setShowCopiedToast(false);
    }, 2000);
  };

  const handleDownload = (format: string) => {
    setDownloadedFormat(format);
    setShowDownloadToast(true);

    // Reset after animation
    setTimeout(() => {
      setShowDownloadToast(false);
    }, 2000);
  };

  return (
    <LayoutFollower className="w-full bg-white py-3 sm:py-4 md:py-6 lg:py-8 xl:py-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-start gap-2 text-base">
          <p className="text-gray-600">Last updated: {lastUpdated}</p>
          <span className="text-gray-400">|</span>
          <div className="relative" ref={downloadRef}>
            <button
              onClick={() => setShowDownloadOptions(!showDownloadOptions)}
              className="flex cursor-pointer items-center gap-1.5 font-medium text-un-blue transition-all hover:underline"
              aria-label="Download entity data in JSON or CSV format"
              aria-expanded={showDownloadOptions}
            >
              Get data
              <Download size={16} />
            </button>
            {showDownloadOptions && (
              <div className="absolute bottom-full -left-1 z-10 mb-1 min-w-35 rounded-lg bg-white px-1.5 py-1.5 shadow-lg">
                <div className="mb-1 flex items-stretch">
                  <a
                    href={`${dataDir}/un-entities.json`}
                    download={`${
                      new Date().toISOString().split("T")[0]
                    }_un-entities.json`}
                    onClick={() => handleDownload("JSON")}
                    className="flex flex-1 items-center gap-2 rounded-lg py-2 pr-1 pl-2 text-sm text-gray-600 transition-all hover:bg-gray-50 hover:text-un-blue"
                    title="Download JSON"
                  >
                    <FileJson size={16} />
                    JSON
                  </a>
                  <button
                    onClick={() =>
                      handleCopyLink(
                        "json",
                        `${window.location.origin}${dataDir}/un-entities.json`,
                      )
                    }
                    className="flex w-8 items-center justify-center rounded-lg text-gray-600 transition-all outline-none hover:bg-gray-50 hover:text-un-blue focus:outline-none"
                    title="Copy link to JSON"
                    aria-label="Copy link to JSON file"
                  >
                    {copiedFormat === "json" ? (
                      <Check size={14} className="text-green-600" />
                    ) : (
                      <Link size={14} />
                    )}
                  </button>
                </div>
                <div className="mb-1 flex items-stretch">
                  <a
                    href={`${dataDir}/un-entities.csv`}
                    download={`${
                      new Date().toISOString().split("T")[0]
                    }_un-entities.csv`}
                    onClick={() => handleDownload("CSV")}
                    className="flex flex-1 items-center gap-2 rounded-lg py-2 pr-1 pl-2 text-sm text-gray-600 transition-all hover:bg-gray-50 hover:text-un-blue"
                    title="Download CSV"
                  >
                    <FileText size={16} />
                    CSV
                  </a>
                  <button
                    onClick={() =>
                      handleCopyLink(
                        "csv",
                        `${window.location.origin}${dataDir}/un-entities.csv`,
                      )
                    }
                    className="flex w-8 items-center justify-center rounded-lg text-gray-600 transition-all outline-none hover:bg-gray-50 hover:text-un-blue focus:outline-none"
                    title="Copy link to CSV"
                    aria-label="Copy link to CSV file"
                  >
                    {copiedFormat === "csv" ? (
                      <Check size={14} className="text-green-600" />
                    ) : (
                      <Link size={14} />
                    )}
                  </button>
                </div>
                {!featureFlags.pdfEntitiesOnly && (
                  <div className="flex items-stretch">
                    <a
                      href={`${dataDir}/un-entities.xlsx`}
                      download={`${
                        new Date().toISOString().split("T")[0]
                      }_un-entities.xlsx`}
                      onClick={() => handleDownload("Excel")}
                      className="flex flex-1 items-center gap-2 rounded-lg py-2 pr-1 pl-2 text-sm text-gray-600 transition-all hover:bg-gray-50 hover:text-un-blue"
                      title="Download Excel"
                    >
                      <FileSpreadsheet size={16} />
                      Excel
                    </a>
                    <button
                      onClick={() =>
                        handleCopyLink(
                          "xlsx",
                          `${window.location.origin}${dataDir}/un-entities.xlsx`,
                        )
                      }
                      className="flex w-8 items-center justify-center rounded-lg text-gray-600 transition-all outline-none hover:bg-gray-50 hover:text-un-blue focus:outline-none"
                      title="Copy link to Excel"
                      aria-label="Copy link to Excel file"
                    >
                      {copiedFormat === "xlsx" ? (
                        <Check size={14} className="text-green-600" />
                      ) : (
                        <Link size={14} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Toast notifications */}
            <Toast message="Link copied to clipboard." show={showCopiedToast} />
            <Toast
              message={`${downloadedFormat} downloaded.`}
              show={showDownloadToast}
            />
          </div>
        </div>
        <p className="mt-2 text-sm leading-tight text-gray-500">
          This Chart is intended to provide a graphical reflection of the
          functional organization of the United Nations system and is for
          informational purposes only. The relevant rules of the organization
          concerned should be consulted in order to establish the legal status,
          functions and reporting lines of each entity shown in this Chart. The
          Chart does not include all offices or entities of the United Nations
          system.
        </p>
        {featureFlags.pdfEntitiesOnly && (
          <p
            className="mt-2 text-sm leading-tight text-gray-500"
            data-methodology-note=""
          >
            {methodologyNote.before}
            <a
              href={methodologyNote.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-un-blue-text hover:underline"
            >
              {methodologyNote.pdfUrl}
            </a>
            {methodologyNote.after}{" "}
            <a
              href={methodologyLink.href}
              className="text-un-blue-text hover:underline"
            >
              {methodologyLink.label}
            </a>
          </p>
        )}
        {/* Only the heading toggles: the notes stay clickable and selectable */}
        <button
          onClick={() => setNotesExpanded((prev) => !prev)}
          className="mt-3 flex cursor-pointer items-center gap-1.5 text-left text-xs font-semibold text-gray-500 hover:text-gray-800"
          aria-expanded={notesExpanded}
          aria-controls="chart-footnotes"
        >
          Footnotes
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${notesExpanded ? "rotate-180" : ""}`}
          />
        </button>
        {notesExpanded && (
          <div id="chart-footnotes" className="mt-2 max-w-5xl space-y-0.5">
            {Object.entries(footnoteDefinitions)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([num, text]) => (
                <div
                  key={num}
                  className="flex text-xs leading-snug text-gray-500"
                >
                  <strong className="w-3 shrink-0 font-semibold">{num}</strong>
                  <span className="flex-1">{text}</span>
                </div>
              ))}
          </div>
        )}
        <FurtherResources />
      </div>
    </LayoutFollower>
  );
}
