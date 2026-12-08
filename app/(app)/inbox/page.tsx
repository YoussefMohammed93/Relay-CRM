import { PageHeader, EmptyState } from "@/components/shell/page-header";

export const dynamic = "force-dynamic";

export default function InboxPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Inbox" subtitle="A demo inbox that changes real records." />
      <EmptyState title="No messages yet" body="Phase 3 wires the two-pane inbox and the demo engine: a scripted email every fifteen seconds that moves a real deal." />
    </div>
  );
}
