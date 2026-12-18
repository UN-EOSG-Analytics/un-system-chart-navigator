import { SiteFamily } from "@un-eosg/ui/components/site-family";
import { SiteFooter } from "@un-eosg/ui/components/site-footer";
import { appFooter } from "@/lib/styles";
import { LayoutFollower } from "./MotionProvider";

/** The site footer: the band of the four sister sites, then the shared
 *  un.org footer of @un-eosg/ui, both full width. The band replaces the
 *  "Further resources" cards that listed the sister sites. */
export default function Footer() {
  return (
    <LayoutFollower className={appFooter.bleed}>
      <SiteFamily
        current="systemChart"
        className={appFooter.footer}
        containerClassName={appFooter.inner}
      />
      <SiteFooter
        className={appFooter.footer}
        containerClassName={appFooter.inner}
      />
    </LayoutFollower>
  );
}
