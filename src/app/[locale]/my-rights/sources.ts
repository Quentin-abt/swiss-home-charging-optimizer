import { adminChNewsUrl, fedlexUrl } from "@/lib/sources/links";

/**
 * Sources of the "My rights" page, linked in the page language where the
 * source exists in it. Each link was checked on 2026-12-02 (title, date and
 * content), the French and English versions on 2026-12-04; labels live in
 * messages/*.json under MyRightsPage.sources and say when a source is in
 * another language.
 */
export const sources = (language: string) =>
  [
    {
      labelKey: "federalCouncil",
      href: adminChNewsUrl("66VYsJf9n5dbavk-IhLan", ["de", "fr"], language),
    },
    {
      labelKey: "draftLaw",
      href: "https://cms.news.admin.ch/fileservice/sdweb-docs-prod-nsbcch-files/files/2026/06/18/14a2e3b8-2a56-44f6-9624-8be9c79969a7.pdf",
    },
    {
      labelKey: "lawch2026",
      href: "https://law.ch/lawnews/2026/06/elektrofahrzeug-ladeinfrastruktur-zu-hause-bundesrat-will-zugang-verbessern/",
    },
    {
      labelKey: "lawchTenants",
      href: "https://law.ch/lawnews/2018/10/e-ladestationen-als-neues-streitthema-teil-1-installation-einer-e-ladestation-in-mehrfamilien-miethaeusern/",
    },
    {
      labelKey: "lawchCondo",
      href: "https://law.ch/lawnews/2018/10/e-ladestationen-als-neues-streitthema-teil-2-installation-einer-e-ladestation-im-stockwerkeigentum/",
    },
    {
      labelKey: "energieSchweiz",
      // www.laden-punkt.ch/de/werkzeuge/ladeinfrastruktur-in-mietobjekten/
      // redirects here.
      href: "https://www.energieschweiz.ch/ladeinfrastruktur/werkzeuge/ladeinfrastruktur-in-mietobjekten/",
    },
    // Code of Obligations (OR / CO) and Civil Code (ZGB / CC).
    {
      labelKey: "co260a",
      href: fedlexUrl("cc/27/317_321_377", "art_260_a", language),
    },
    {
      labelKey: "cc647c",
      href: fedlexUrl("cc/24/233_245_233", "art_647_c", language),
    },
    {
      labelKey: "cc647d",
      href: fedlexUrl("cc/24/233_245_233", "art_647_d", language),
    },
  ] as const;
