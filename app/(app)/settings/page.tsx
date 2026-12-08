import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" subtitle="Profile, team, pipeline and the demo controls." />
      <EmptyState
        title={`Signed in as ${user.name}`}
        body={`Role: ${user.role}. Phase 4 adds profile, team management, the pipeline editor and the demo controls here.`}
      />
    </div>
  );
}
