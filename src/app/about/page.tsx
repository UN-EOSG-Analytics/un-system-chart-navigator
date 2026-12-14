import type { Metadata } from "next";
import Link from "next/link";
import { typography } from "@un-eosg/ui/typography";
import cebData from "@/data/ceb-members.json";
import { filterConfigs, showControl } from "@/lib/constants";
import { layout } from "@/lib/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About",
  description:
    "About the UN System Chart Navigator — its purpose, what it shows, where its data comes from and how its views are defined.",
  alternates: { canonical: "/about/" },
};

const cebDate = new Date(cebData.source.date + "T00:00:00").toLocaleDateString(
  "en-GB",
  { day: "numeric", month: "long", year: "numeric" },
);

const a = "text-un-blue-text underline-offset-2 hover:underline";
const h2 = cn(typography.sectionTitle, "mb-3");
const h3 = cn(typography.subTitle, "mt-6 mb-2");
const p = cn(typography.prose, "mb-4");
const list = cn(typography.prose, "mb-4 list-disc space-y-1.5 ps-5");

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
          <p className={p}>
            Where the Chart names a group of bodies, such as the sanctions
            committees, the item (and some headings) opens a panel that links to
            the list kept on a United Nations website, with a note that the list
            is external. Governing bodies, such as executive boards, are not
            separate entries: they appear in the panel of the entity they
            govern.
          </p>

          <h3 className={h3}>Where the data comes from</h3>
          <p className={p}>
            Names, websites, headquarters and the other details in each panel
            come from the navigator&rsquo;s entity dataset. The entries shown
            can be downloaded under &ldquo;Get data&rdquo; on the home page.
          </p>

          <h3 className={h3}>The views</h3>
          <p className={p}>
            &ldquo;{showControl.all}&rdquo; shows every entry. The other two
            views keep only some entries; the sources each view draws on are
            listed here.
          </p>
          <p className={cn(p, "mb-2")}>
            <strong className="font-semibold">
              {filterConfigs.staff.label}
            </strong>{" "}
            — entries for which UN system documents report staff or expenses. An
            entry is included when it has:
          </p>
          <ul className={list}>
            <li>
              a row of its own in the table of expenses of the organizations of
              the UN system (<Doc symbol="A/81/408" />, table 3A);
            </li>
            <li>
              a line in the CEB&rsquo;s staff statistics (CEB/2026/HLCM/HR/18,
              table 1A);
            </li>
            <li>
              an entry in the table of Secretariat staff by department and
              office (<Doc symbol="A/80/508" />, annex, table 1.B); or, where
              these three are silent,
            </li>
            <li>
              a row of its own in the CEB&rsquo;s personnel data (
              <a
                href="https://unsceb.org/data-download"
                target="_blank"
                rel="noopener noreferrer"
                className={a}
              >
                Data Download
              </a>
              , as at 14 December 2026).
            </li>
          </ul>
          <p className={p}>
            An office under the Secretariat with no row of its own in A/81/408
            is included through that table&rsquo;s row &ldquo;United
            Nations&rdquo;, which covers the core operations of the Secretariat.
            For the IMF, IBRD, IDA and IFC, the basis is the clause of their
            Articles of Agreement that requires an annual report with an audited
            statement of accounts. The World Bank Group is shown whenever IBRD,
            IDA or IFC is, since its entry groups them. A list item follows the
            bodies it stands for: the special political missions each have an
            entry of their own in A/80/508, so that item is included; the
            committees and commissions of the other lists have none, so those
            items are not.
          </p>
          <p className={p}>
            <strong className="font-semibold">{filterConfigs.ceb.label}</strong>{" "}
            — members of the UN System Chief Executives Board for Coordination,
            as listed on the CEB&rsquo;s{" "}
            <a
              href={cebData.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className={a}
            >
              Board Members
            </a>{" "}
            page as at {cebDate}. The United Nations is a member as a whole; its
            departments and offices are not listed separately. Membership is not
            extended to the parts of a member: the World Bank Group is included,
            IBRD, IDA and IFC are not.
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
