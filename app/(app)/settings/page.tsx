import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { getWorkspace, listStages, listTeam } from "@/lib/queries/settings";
import { PageHeader } from "@/components/shell/page-header";
import { AccountSection } from "@/components/settings/account-section";
import { AppearanceSection } from "@/components/settings/appearance-section";
import { DataSection } from "@/components/settings/data-section";
import { TeamSection } from "@/components/settings/team-section";
import { WorkspaceSection } from "@/components/settings/workspace-section";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Settings",
  description: "Workspace name and currency, the pipeline stages, the team and the appearance.",
  path: "/settings",
});

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  const [workspace, team, stages] = await Promise.all([getWorkspace(), listTeam(), listStages()]);
  const canManage = user.role === "ADMIN";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Settings"
        subtitle="Your account, the team and what each role can do, how the workspace looks, and the demo data."
      />
      <AccountSection name={user.name} email={user.email} />
      <TeamSection members={team} viewerId={user.id} canManage={canManage} />
      <AppearanceSection />
      <WorkspaceSection workspace={workspace} stages={stages} canManage={canManage} />
      <DataSection />
    </div>
  );
}
