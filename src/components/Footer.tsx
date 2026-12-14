import { SiteFooter } from "@un-eosg/ui/components/site-footer";
import { appFooter } from "@/lib/styles";

/** The site footer: the shared un.org footer of @un-eosg/ui, full width. */
export default function Footer() {
  return (
    <div data-eosg-ui="" className={appFooter.bleed}>
      <SiteFooter
        className={appFooter.footer}
        containerClassName={appFooter.inner}
      />
    </div>
  );
}
