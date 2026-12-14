import type { Metadata } from "next";
import Link from "next/link";
import { typography } from "@un-eosg/ui/typography";
import { layout } from "@/lib/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "About the UN System Chart Navigator — its purpose, context and methodology.",
  alternates: { canonical: "/about/" },
};

const a = "text-un-blue-text underline-offset-2 hover:underline";
const h2 = cn(typography.sectionTitle, "mb-3");
const h3 = cn(typography.subTitle, "mt-6 mb-2");
const p = cn(typography.prose, "mb-4");

function Doc({ symbol }: { symbol: string }) {
  return (
    <a
      href={`https://docs.un.org/${symbol}`}
      target="_blank"
      rel="noopener noreferrer"
      className={a}
    >
      {symbol}
    </a>
  );
}

export default function AboutPage() {
  return (
    <main className={cn(layout.pageMain, typography.prose)}>
      <div className="mb-10">
        <Link
          href="/"
          className={cn(
            "-my-2 inline-flex min-h-11 touch-manipulation items-center text-sm font-medium",
            a,
          )}
        >
          ← Back to Chart
        </Link>
      </div>

      <h1 className={cn(typography.pageTitle, "mb-2")}>About</h1>
      <p className={cn(typography.lead, "mb-10 text-muted-foreground")}>
        What this navigator is, what it shows and where its data comes from.
      </p>

      <div className="space-y-12">
        <section>
          <h2 className={h2}>Purpose</h2>
          <p className={p}>
            The UN System Chart Navigator is an interactive way to explore the
            entities that make up the United Nations system — their place within
            the principal organs and how they relate to one another. It is
            designed to make a complex landscape easier to understand for
            delegates, staff, researchers, and the public.
          </p>
        </section>

        <section>
          <h2 className={h2}>Context</h2>
          <p className={p}>
            As part of the UN80 Initiative to build a more efficient and
            effective Organization, the General Assembly adopted resolution{" "}
            <Doc symbol="A/RES/80/251" /> on 31 March 2026. It requests the
            development of &ldquo;digital tools and portals … to support a
            system-wide perspective and enhance coherence across the United
            Nations system.&rdquo;
          </p>
          <p className={p}>
            This navigator is offered in that spirit: a clear, navigable view of
            the UN system to help users see how its many parts fit together.
          </p>
        </section>

        <section
          id="methodology"
          data-methodology=""
          className="scroll-mt-[calc(var(--header-h)+1.5rem)]"
        >
          <h2 className={h2}>Methodology</h2>

          <h3 className={h3}>What the chart shows</h3>
          <p className={p}>
            The chart lists the items of the published{" "}
            <a
              href="https://www.un.org/delegate/page/un-system-chart"
              target="_blank"
              rel="noopener noreferrer"
              className={a}
            >
              UN System Chart
            </a>{" "}
            under its principal organs and headings, and the offices named in
            its notes. It also lists the six Main Committees of the General
            Assembly and the peacekeeping operations one by one.
          </p>
          <h3 className={h3}>Scope &amp; Limitations</h3>
          <p className={p}>
            This navigator is intended for informational and exploratory
            purposes only. It is not an authoritative or exhaustive listing of
            all United Nations bodies and entities. Entity details, links, and
            classifications reflect the best available information at the time
            of the most recent data update.
          </p>

          <h3 className={h3}>Updates</h3>
          <p className={p}>
            Data is reviewed and updated periodically. If you notice an error or
            omission, you are welcome to{" "}
            <a href="mailto:support@eosg.dev" className={a}>
              get in touch
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
