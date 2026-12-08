import { PageHeader, EmptyState } from "@/components/shell/page-header";

export const dynamic = "force-dynamic";

export default function ContactsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Contacts" subtitle="People, the company they belong to, the deals they touch." />
      <EmptyState title="No contacts yet" body="Phase 2 adds the list, the detail page with their deals and activity, and create, edit and archive." />
    </div>
  );
}
