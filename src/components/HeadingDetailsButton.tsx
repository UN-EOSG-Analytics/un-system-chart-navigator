import { HeadingListPage } from "@/lib/constants";
import { headingDetails } from "@/lib/styles";
import { cn, createEntitySlug } from "@/lib/utils";
import { PanelRight } from "lucide-react";
import { ReactNode } from "react";

interface HeadingDetailsButtonProps {
  page: HeadingListPage;
  onEntityClick: (entitySlug: string) => void;
  /** Organ label, added to the accessible name of a box or category heading */
  organLabel?: string;
  className?: string;
  iconClassName?: string;
  children: ReactNode;
}

/**
 * Heading text that opens the sidebar of a heading list page (an external
 * list of bodies) instead of linking out. Rendered inside the heading
 * element, so it keeps the heading's look and level.
 */
export default function HeadingDetailsButton({
  page,
  onEntityClick,
  organLabel,
  className,
  iconClassName,
  children,
}: HeadingDetailsButtonProps) {
  const name =
    page.heading === "organ" || !organLabel
      ? page.entity_long
      : `${page.entity_long}, ${organLabel}`;
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onEntityClick(createEntitySlug(page.entity));
      }}
      aria-label={`View details for ${name}`}
      className={cn(headingDetails.button, className)}
    >
      {children}
      <PanelRight
        className={cn(headingDetails.icon, iconClassName)}
        aria-hidden="true"
      />
    </button>
  );
}
