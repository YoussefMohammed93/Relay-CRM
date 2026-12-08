import { PageHeader, EmptyState } from "@/components/shell/page-header";

export const dynamic = "force-dynamic";

export default function DealsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Deals" subtitle="Kanban and table, one filter set, one deal drawer." />
      <EmptyState title="No deals to show" body="Phase 2 brings the kanban, the table, filters in the URL and the deal drawer. This page is the shell they land in." />
    </div>
  );
}
