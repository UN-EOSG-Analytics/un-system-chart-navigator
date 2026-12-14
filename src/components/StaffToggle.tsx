"use client";

import { BinaryToggle } from "@un-eosg/ui/components/binary-toggle";
import { createContext, useContext } from "react";
import { staffToggle } from "@/lib/constants";
import { getStaffMark } from "@/lib/staffMarks";
import { entityModal, filterControls } from "@/lib/styles";

/** Whether the staff toggle is on, for the chips below the controls row. */
export const StaffContext = createContext(false);

/** Whether the toggle is on (chips of entries with state `not` dim). */
export function useStaffOn(): boolean {
  return useContext(StaffContext);
}

/**
 * The staff toggle: `BinaryToggle` from `@un-eosg/ui` (switch variant), used
 * as shipped. The wrapper only supplies the semantic colours the component
 * reads (`.eosg-ui` in globals.css).
 */
export function StaffToggle({
  on,
  onChange,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className={filterControls.staffToggle} data-staff-toggle="">
      <BinaryToggle
        variant="switch"
        label={staffToggle.label}
        options={staffToggle.options}
        value={on ? "on" : "off"}
        onValueChange={(v) => onChange(v === "on")}
      />
    </div>
  );
}

/** The notice's first sentence, under the controls row while the toggle is on. */
export function StaffNotice({ on }: { on: boolean }) {
  return on ? (
    <p className={filterControls.staffNotice} data-staff-notice="">
      {staffToggle.notice}
    </p>
  ) : null;
}

/** The entry's sourced lines, in its sidebar while the toggle is on. */
export function StaffLines({
  id,
  heading,
}: {
  id: string;
  heading: (text: string) => React.ReactNode;
}) {
  const { lines } = getStaffMark(id);
  if (lines.length === 0) return null;
  return (
    <div data-staff-lines="">
      {heading(staffToggle.label)}
      <div className={entityModal.staffLines}>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}
