import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { DashboardBackdrop } from "@/components/shell/dashboard-backdrop";
import { Sidebar } from "@/components/shell/sidebar";
import { MobileNav } from "@/components/shell/mobile-nav";
import { Topbar } from "@/components/shell/topbar";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = "force-dynamic";

async function unreadCount(): Promise<number> {
  try {
    return await prisma.email.count({ where: { readAt: null, direction: "INBOUND" } });
  } catch {
    return 0;
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await unreadCount();

  return (
    <div className="relay min-h-dvh bg-relay-base text-relay-text-1">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(900px 520px at 18% -8%, rgba(76,141,255,0.16), transparent 62%), radial-gradient(720px 460px at 92% 8%, rgba(47,107,255,0.12), transparent 60%)",
        }}
      />
      <DashboardBackdrop />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1800px]">
        <Sidebar unread={unread} />
        <div className="flex min-w-0 flex-1 flex-col gap-4 px-3 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-3 lg:px-6 lg:pb-8">
          <Topbar name={user.name} role={user.role} email={user.email} avatarColor={user.avatarColor} />
          {children}
        </div>
      </div>
      <MobileNav />
      <Toaster position="bottom-right" />
    </div>
  );
}
