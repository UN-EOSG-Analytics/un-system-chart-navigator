import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { footnoteDefinitions } from "@/lib/constants";
import { footnoteMark } from "@/lib/styles";

interface CategoryFootnoteProps {
  footnoteNumbers: number[];
  /**
   * Reachable by Tab (opens the note on keyboard focus). Off inside a heading
   * row that is itself a button, so no focusable element nests in another.
   */
  focusable?: boolean;
}

export default function Footnote({
  footnoteNumbers,
  focusable = true,
}: CategoryFootnoteProps) {
  return (
    <Tooltip delayDuration={50} disableHoverableContent>
      <TooltipTrigger asChild>
        <sup tabIndex={focusable ? 0 : undefined} className={footnoteMark}>
          {footnoteNumbers.join(",")}
        </sup>
      </TooltipTrigger>
      <TooltipContent
        side="top"
        align="center"
        sideOffset={8}
        className="w-fit max-w-xs border border-slate-200 bg-white px-2.5 py-1.5 text-left text-slate-800 shadow-lg"
        hideWhenDetached
        avoidCollisions={true}
        collisionPadding={12}
      >
        <div className="text-left text-xs leading-snug text-wrap">
          <div className="space-y-1.5">
            {footnoteNumbers.map((num) => (
              <div key={num} className="flex items-start gap-2">
                <span className="flex-shrink-0 font-medium">{num}</span>
                <span className="text-wrap">{footnoteDefinitions[num]}</span>
              </div>
            ))}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
