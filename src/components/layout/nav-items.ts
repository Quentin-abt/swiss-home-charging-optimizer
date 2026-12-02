// Single list of navigation entries, shared by the desktop and mobile menus.
// `labelKey` points to a message in the "Navigation" namespace.
export const navItems = [
  { href: "/", labelKey: "home" },
  { href: "/simulator", labelKey: "simulator" },
  { href: "/results", labelKey: "results" },
  { href: "/my-rights", labelKey: "myRights" },
  { href: "/methodology", labelKey: "methodology" },
] as const;
