import { PageHeader, EmptyState } from "@/components/shell/page-header";

export const dynamic = "force-dynamic";

export default function CompaniesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Companies" subtitle="Accounts, their contacts and their pipeline." />
      <EmptyState title="No companies yet" body="Phase 2 adds the list, the detail page with contacts, deals and activity, and archive." />
    </div>
  );
}
