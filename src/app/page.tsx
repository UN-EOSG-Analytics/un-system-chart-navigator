import Anniversary from "@/components/Anniversary";
import EntitiesGrid from "@/components/EntityGrid";
import GetDataFooter from "@/components/GetDataFooter";
import Header from "@/components/Header";
import OrganizationsView from "@/components/lenses/OrganizationsView";
import OrgansView from "@/components/lenses/OrgansView";
import TypesView from "@/components/lenses/TypesView";
import { homeVersions } from "@/components/prototype/registry";
import { VersionSwitch } from "@/components/prototype/VersionSwitch";
import { lens } from "@/lib/styles";
import { Suspense } from "react";

/** The chart as it is today (the "Current" version). */
function CurrentChart() {
  return (
    <main className="w-full grow pt-[calc(8rem+var(--proto-bar-h))] pb-3 sm:pt-[calc(8.5rem+var(--proto-bar-h))] sm:pb-4 md:pb-5 lg:pb-6 xl:pb-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2.5 sm:gap-3.5">
        <Suspense fallback={<div className="min-h-screen"></div>}>
          <EntitiesGrid />
        </Suspense>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <Anniversary />
      <VersionSwitch
        set={homeVersions}
        views={{
          current: <CurrentChart />,
          types: (
            <main className={lens.main}>
              <TypesView />
            </main>
          ),
          organizations: (
            <main className={lens.main}>
              <OrganizationsView />
            </main>
          ),
          organs: (
            <main className={lens.main}>
              <OrgansView />
            </main>
          ),
        }}
      />
      <GetDataFooter />
    </>
  );
}
