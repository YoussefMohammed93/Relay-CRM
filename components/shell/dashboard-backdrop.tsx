"use client";

import { usePathname } from "next/navigation";

/**
 * The approved backdrop belongs to the dashboard and to nothing else. The
 * layout renders this once, and it renders nothing on any other route, so the
 * art can sit behind the sidebar, the topbar and the content on /dashboard
 * without leaking onto the lists, deals, inbox or settings.
 */
export function DashboardBackdrop() {
  const pathname = usePathname();

  if (pathname !== "/dashboard") return null;

  return <div aria-hidden className="dashboard-backdrop" />;
}
