"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { principalOrganConfigs } from "@/lib/constants";
import { getOrganDetailsSlug } from "@/lib/entities";
import { focusRing } from "@/lib/styles";
import { cn } from "@/lib/utils";

interface PrincipalOrganBadgeProps {
  organ: string;
  className?: string;
}

/**
 * An organ's name in its colour, in a sidebar. It opens the organ's own
 * sidebar (as its tile on the chart does); it does not link out.
 */
export default function PrincipalOrganBadge({
  organ,
  className = "",
}: PrincipalOrganBadgeProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = getOrganDetailsSlug(organ);
  const current = searchParams.get("entity")?.toLowerCase() === slug;

  const badgeClasses = cn(
    "inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-normal text-gray-700",
    principalOrganConfigs[organ]?.bgColor || "bg-gray-100",
    className,
  );

  if (!slug || current) return <span className={badgeClasses}>{organ}</span>;

  return (
    <button
      type="button"
      onClick={() => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("entity", slug);
        router.replace(`/?${params.toString()}`, { scroll: false });
      }}
      aria-label={`View details for ${principalOrganConfigs[organ]?.label ?? organ}`}
      className={cn(
        badgeClasses,
        focusRing,
        "cursor-pointer transition-[filter] duration-150 hover:brightness-95",
      )}
    >
      {organ}
    </button>
  );
}
