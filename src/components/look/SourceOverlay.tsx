"use client";

/**
 * Provenance overlay (a developer tool, not visitor content).
 *
 * Mark an element with <Src kind from note> (or the same data-src-* attributes
 * by hand). When the URL has ?sources=1, <SourceOverlay /> outlines every
 * marked element by kind, outlines unmarked text in dashed grey, and shows a
 * card with the source on hover (click pins the card).
 *
 * The same file is copied into Mandates, Open UN and the system chart; keep the
 * copies identical until it moves into @un-eosg/ui.
 */

import {
  createElement,
  useCallback,
  useEffect,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

export type SrcKind = "quote" | "data" | "ai" | "repo" | "agent";

export const SRC_KINDS: Record<
  SrcKind,
  { label: string; color: string; meaning: string }
> = {
  quote: {
    label: "Quote",
    color: "#1b7f3b",
    meaning: "Literal text from an official document",
  },
  data: {
    label: "Data",
    color: "#0b62c4",
    meaning: "A number or field from a dataset, computed by code",
  },
  ai: {
    label: "AI",
    color: "#b8135a",
    meaning: "AI-generated summary or classification",
  },
  repo: {
    label: "Repo",
    color: "#8a5a00",
    meaning: "Text that already existed in the repository",
  },
  agent: {
    label: "Draft",
    color: "#6b3fb5",
    meaning: "Text written by the agent for these drafts — check it",
  },
};

type SrcProps = {
  kind: SrcKind;
  /** Where it comes from: document symbol + paragraph, dataset + field, script, file. */
  from: string;
  /** How it was derived, if not obvious. */
  note?: string;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
};

/** Marks its children with their source. Renders no extra styling. */
export function Src({
  kind,
  from,
  note,
  as = "span",
  className,
  children,
}: SrcProps) {
  return createElement(
    as,
    {
      className,
      "data-src-kind": kind,
      "data-src-from": from,
      ...(note ? { "data-src-note": note } : {}),
    },
    children,
  );
}

/** Attributes to spread on an element instead of wrapping it. */
export function srcAttrs(kind: SrcKind, from: string, note?: string) {
  return {
    "data-src-kind": kind,
    "data-src-from": from,
    ...(note ? { "data-src-note": note } : {}),
  } as Record<string, string>;
}

const PARAM = "sources";

export function sourcesOn(search: string) {
  return new URLSearchParams(search).get(PARAM) === "1";
}

/** Returns href with ?sources=1 set or removed. */
export function withSources(href: string, on: boolean) {
  const url = new URL(href, "http://x");
  if (on) url.searchParams.set(PARAM, "1");
  else url.searchParams.delete(PARAM);
  return `${url.pathname}${url.search}${url.hash}`;
}

function useSourcesFlag() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const read = () => setOn(sourcesOn(window.location.search));
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("sources-change", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("sources-change", read);
    };
  }, []);
  return on;
}

/** A small toggle for the prototype bar. */
export function SourcesToggle({ className }: { className?: string }) {
  const on = useSourcesFlag();
  const toggle = useCallback(() => {
    const next = withSources(window.location.href, !on);
    window.history.replaceState(window.history.state, "", next);
    window.dispatchEvent(new Event("sources-change"));
  }, [on]);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={on}
      onClick={toggle}
      title="Show where each element comes from (developer overlay)"
    >
      Sources {on ? "on" : "off"}
    </button>
  );
}

const STYLE = `
html[data-sources] [data-src-kind]{outline:2px solid var(--src-c);outline-offset:1px;cursor:help}
.src-box{position:fixed;z-index:2147483644;border:1px dashed #9a9a9a;pointer-events:none}
${(Object.keys(SRC_KINDS) as SrcKind[])
  .map(
    (k) =>
      `html[data-sources] [data-src-kind="${k}"]{--src-c:${SRC_KINDS[k].color}}`,
  )
  .join("\n")}
.src-card{position:fixed;z-index:2147483646;max-width:360px;background:#fff;color:#111;border:1px solid #d0d0d0;border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:10px 12px;font:13px/1.4 system-ui,sans-serif;pointer-events:none}
.src-card[data-pinned]{pointer-events:auto}
.src-card b{display:block;margin-bottom:2px}
.src-card code{font-size:12px;word-break:break-all;background:#f4f4f4;padding:1px 3px;border-radius:3px}
.src-legend{position:fixed;right:12px;bottom:12px;z-index:2147483645;background:#fff;color:#111;border:1px solid #d0d0d0;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,.15);padding:8px 10px;font:12px/1.5 system-ui,sans-serif}
.src-legend span{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
`;

type Card = { x: number; y: number; el: Element; pinned: boolean };

function describe(el: Element) {
  const kind = el.getAttribute("data-src-kind") as SrcKind | null;
  if (!kind) {
    return {
      title: "Source not marked",
      color: "#777",
      from: "",
      note: "Nobody has marked this text yet. Mark it with <Src>.",
    };
  }
  const meta = SRC_KINDS[kind];
  return {
    title: `${meta.label} — ${meta.meaning}`,
    color: meta.color,
    from: el.getAttribute("data-src-from") ?? "",
    note: el.getAttribute("data-src-note") ?? "",
  };
}

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "TEMPLATE"]);

/**
 * Finds parents of unmarked visible text inside `root`. It does not change the
 * DOM (attribute writes during streaming hydration cause hydration errors).
 */
function findUnmarked(root: Element) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const parents = new Set<Element>();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent || n.textContent.trim().length < 2) continue;
    const parent = n.parentElement;
    if (!parent || SKIP.has(parent.tagName.toUpperCase())) continue;
    if (
      parent.closest("[data-src-kind],[data-src-ignore],.src-card,.src-legend")
    )
      continue;
    parents.add(parent);
  }
  return parents;
}

type Box = { top: number; left: number; width: number; height: number };

/**
 * Mount once per page (inside the layout). `root` is the CSS selector of the
 * area to check for unmarked text (default: main).
 */
export function SourceOverlay({ root = "main" }: { root?: string }) {
  const on = useSourcesFlag();
  const [card, setCard] = useState<Card | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [boxes, setBoxes] = useState<Box[]>([]);

  useEffect(() => {
    const html = document.documentElement;
    if (!on) {
      html.removeAttribute("data-sources");
      return;
    }
    html.setAttribute("data-sources", "");
    let timer = 0;
    let frame = 0;
    let unmarked = new Set<Element>();
    const layout = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const next: Box[] = [];
        unmarked.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight)
            return;
          next.push({
            top: r.top - 1,
            left: r.left - 1,
            width: r.width + 2,
            height: r.height + 2,
          });
        });
        setBoxes(next);
      });
    };
    const recount = () => {
      const area = document.querySelector(root) ?? document.body;
      const next: Record<string, number> = {};
      area.querySelectorAll("[data-src-kind]").forEach((el) => {
        const k = el.getAttribute("data-src-kind")!;
        next[k] = (next[k] ?? 0) + 1;
      });
      unmarked = findUnmarked(area);
      next.unmarked = unmarked.size;
      setCounts(next);
      layout();
    };
    // Wait until streamed parts have hydrated.
    timer = window.setTimeout(recount, 600);
    window.addEventListener("scroll", layout, { passive: true, capture: true });
    window.addEventListener("resize", layout);
    const observer = new MutationObserver((records) => {
      if (records.every((r) => r.type === "attributes")) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(recount, 300);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const find = (start: Element | null) => {
      for (let el = start; el; el = el.parentElement) {
        if (el.hasAttribute("data-src-kind") || unmarked.has(el)) return el;
      }
      return null;
    };
    const over = (event: MouseEvent) => {
      const target = find(event.target as Element | null);
      setCard((prev) => {
        if (prev?.pinned) return prev;
        return target
          ? { x: event.clientX, y: event.clientY, el: target, pinned: false }
          : null;
      });
    };
    const click = (event: MouseEvent) => {
      if ((event.target as Element).closest(".src-card")) return;
      const target = find(event.target as Element | null);
      if (!event.altKey) return; // Alt+click pins; a plain click keeps links working.
      event.preventDefault();
      setCard(
        target
          ? { x: event.clientX, y: event.clientY, el: target, pinned: true }
          : null,
      );
    };
    document.addEventListener("mouseover", over);
    document.addEventListener("click", click, true);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", layout, { capture: true });
      window.removeEventListener("resize", layout);
      setBoxes([]);
      document.removeEventListener("mouseover", over);
      document.removeEventListener("click", click, true);
      html.removeAttribute("data-sources");
      setCard(null); // no stale card when the overlay comes back
    };
  }, [on, root]);

  if (!on) return null;
  const info = card ? describe(card.el) : null;
  const left = card ? Math.min(card.x + 14, window.innerWidth - 380) : 0;
  const top = card ? Math.min(card.y + 14, window.innerHeight - 140) : 0;
  return (
    <>
      <style>{STYLE}</style>
      {boxes.map((b, i) => (
        <div key={i} className="src-box" style={b} aria-hidden="true" />
      ))}
      <div
        className="src-legend"
        data-src-ignore=""
        aria-label="Sources overlay legend"
      >
        {(Object.keys(SRC_KINDS) as SrcKind[]).map((k) => (
          <div key={k}>
            <span style={{ background: SRC_KINDS[k].color }} />
            {SRC_KINDS[k].label} · {counts[k] ?? 0}
          </div>
        ))}
        <div>
          <span style={{ border: "1px dashed #777" }} />
          Not marked · {counts.unmarked ?? 0}
        </div>
        <div style={{ color: "#666" }}>
          Hover to see a source, Alt+click to pin.
        </div>
      </div>
      {info && card ? (
        <div
          className="src-card"
          data-pinned={card.pinned ? "" : undefined}
          style={{ left, top, borderTop: `3px solid ${info.color}` }}
          role="tooltip"
        >
          <b>{info.title}</b>
          {info.from ? (
            <div>
              From <code>{info.from}</code>
            </div>
          ) : null}
          {info.note ? <div>{info.note}</div> : null}
        </div>
      ) : null}
    </>
  );
}
