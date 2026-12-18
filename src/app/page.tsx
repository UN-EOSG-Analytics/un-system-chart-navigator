import Anniversary from "@/components/Anniversary";
import EntitiesGrid from "@/components/EntityGrid";
import GetDataFooter from "@/components/GetDataFooter";
import { Suspense } from "react";
import { layout } from "@/lib/styles";
import { homeHeading } from "@/lib/constants";

export default function Home() {
  return (
    <>
      <Anniversary />
      <main className={layout.homeMain}>
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2.5 sm:gap-3.5">
          <div className={layout.heading}>
            <h1 className={layout.title}>{homeHeading.title}</h1>
            <p className={layout.intro}>{homeHeading.intro}</p>
          </div>
          <Suspense fallback={<div className="min-h-screen"></div>}>
            <EntitiesGrid />
          </Suspense>
        </div>
      </main>
      <GetDataFooter />
    </>
  );
}
