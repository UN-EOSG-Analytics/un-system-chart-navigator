import type { Metadata } from "next";
import { MethodologyRedirect } from "./redirect";
import { layout } from "@/lib/styles";

// The methodology now lives on the About page. A static page (no server):
// meta refresh and a canonical link in the HTML, plus a client redirect that
// keeps the anchor.
const TARGET = "/about/#methodology";

export const metadata: Metadata = {
  title: "Methodology",
  alternates: { canonical: "/about/" },
  robots: { index: false, follow: true },
};

export default function MethodologyPage() {
  return (
    <main className={layout.pageMain}>
      {/* React hoists this into <head> */}
      <meta httpEquiv="refresh" content={`0; url=${TARGET}`} />
      <MethodologyRedirect to={TARGET} />
      <p>
        The methodology has moved to the{" "}
        <a href={TARGET} className="text-un-blue-text hover:underline">
          About page
        </a>
        .
      </p>
    </main>
  );
}
