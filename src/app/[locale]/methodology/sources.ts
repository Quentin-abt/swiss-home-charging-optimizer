/**
 * Sources of the methodology page. Each page was fetched and its title and
 * cited facts checked on 2026-12-02. Labels live in messages/*.json under
 * MethodologyPage.sources. (The CKW 2027 tariffs press release could not be
 * checked automatically, so it is not listed.) Federal press releases are
 * linked in the page language when published in it (French versions checked
 * on 2026-12-04), else in German.
 */
import { REPOSITORY_URL } from "@/lib/site";
import { adminChNewsUrl } from "@/lib/sources/links";

export { REPORT_ERROR_URL, REPOSITORY_URL } from "@/lib/site";

export const sources = (language: string) =>
  [
    { labelKey: "elcom", href: "https://www.strompreis.elcom.admin.ch/" },
    {
      labelKey: "dataReadme",
      href: `${REPOSITORY_URL}/blob/main/data/README.md`,
    },
    {
      labelKey: "tariffs2027",
      href: adminChNewsUrl("1miE201yRzoA", ["de", "fr"], language),
    },
    {
      labelKey: "tcsLosses",
      href: "https://www.tcs.ch/de/der-tcs/presse/medienmitteilungen-2025/ladeverlust.php",
    },
    {
      labelKey: "tcsPrices",
      href: "https://www.tcs.ch/de/testberichte-ratgeber/ratgeber/elektromobilitaet/elektroauto-unterwegs-laden.php",
    },
    {
      labelKey: "tcsNoWallbox",
      href: "https://www.tcs.ch/assets/docs/presse/2026/20260319-medienmitteilung-e-auto-ohne-wallbox.pdf",
    },
    {
      labelKey: "srf",
      href: "https://www.srf.ch/news/schweiz/dynamische-stromtarife-ekz-bieten-dynamische-tarife-an-viele-andere-firmen-noch-nicht",
    },
    {
      labelKey: "adacLosses",
      href: "https://www.adac.de/rund-ums-fahrzeug/elektromobilitaet/laden/ladeverluste-elektroauto-studie/",
    },
    {
      labelKey: "adacConsumption",
      href: "https://www.adac.de/rund-ums-fahrzeug/elektromobilitaet/elektroauto/stromverbrauch-elektroautos-adac-test/",
    },
    {
      labelKey: "sfoe",
      href: adminChNewsUrl("Fr7Zcz8GPtKzQ6snXZAXU", ["de", "fr"], language),
    },
  ] as const;
