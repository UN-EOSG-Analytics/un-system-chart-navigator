import Anniversary from "@/components/Anniversary";
import EntitiesGrid from "@/components/EntityGrid";
import GetDataFooter from "@/components/GetDataFooter";
import { Suspense } from "react";
import { layout } from "@/lib/styles";

export default function Home() {
  return (
    <>
      <Anniversary />
      <main className={layout.homeMain}>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2.5 sm:gap-3.5">
          <Suspense fallback={<div className="min-h-screen"></div>}>
            <EntitiesGrid />
          </Suspense>
        </div>
      </main>
      <GetDataFooter />
    </>
  );
}
