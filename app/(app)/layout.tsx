import type { Metadata } from "next";

import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { Sidebar } from "@/components/shell/sidebar";
import { MobileNav } from "@/components/shell/mobile-nav";
import { Topbar } from "@/components/shell/topbar";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = "force-dynamic";

/**
 * Nothing behind the sign-in belongs in a search index: it is one person's
 * pipeline. Each page repeats this through pageMetadata(), so a page that
 * forgets to is still covered by this layout.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

async function unhandledCount(): Promise<number> {
  try {
    // the badge counts what still needs an answer, not what has been opened
    return await prisma.email.count({ where: { handledAt: null, direction: "INBOUND" } });
  } catch {
    return 0;
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await unhandledCount();

  return (
    <div className="relay h-dvh overflow-hidden bg-relay-base text-relay-text-1">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(900px 520px at 18% -8%, rgba(76,141,255,0.16), transparent 62%), radial-gradient(720px 460px at 92% 8%, rgba(47,107,255,0.12), transparent 60%)",
        }}
      />
      <div aria-hidden className="app-backdrop" />
      <div className="relative z-10 mx-auto flex h-dvh w-full max-w-[1800px]">
        <Sidebar unread={unread} />
        {/* the only scrolling region, so the sidebar and the header bar stay put */}
        <div
          id="app-scroll"
          className="min-w-0 flex-1 overflow-y-auto overscroll-y-contain pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-8"
        >
          <div className="glass-fill sticky top-0 z-20 border-b border-relay-hairline-soft px-3 pb-2 pt-3 lg:px-6">
            <Topbar name={user.name} role={user.role} email={user.email} avatarColor={user.avatarColor} />
          </div>
          <div className="flex flex-col gap-4 px-3 pt-4 lg:px-6">{children}</div>
        </div>
      </div>
      <MobileNav />
      <Toaster position="bottom-right" />
    </div>
  );
}
