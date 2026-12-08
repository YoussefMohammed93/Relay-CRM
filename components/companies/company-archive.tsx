"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { popupSurface } from "@/components/ui/field";
import { archiveCompany } from "@/lib/actions/company";

export function CompanyArchiveButton({
  id,
  name,
  disabledReason,
}: {
  id: string;
  name: string;
  disabledReason?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onArchive() {
    setPending(true);
    setError(null);
    const result = await archiveCompany(id);
    setPending(false);
    if (result.ok) {
      toast.success(`${name} archived`);
      setOpen(false);
      router.push("/companies");
      router.refresh();
      return;
    }
    setError(result.error);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={Boolean(disabledReason)}
            title={disabledReason ?? undefined}
          >
            Archive
          </Button>
        }
      />
      <DialogContent className="border text-relay-text-1" style={popupSurface}>
        <DialogHeader>
          <DialogTitle>Archive {name}?</DialogTitle>
          <DialogDescription>
            The company leaves every list. Its contacts and deals stay in the workspace, and an
            admin can restore it later.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="rounded-xl border border-relay-danger/30 bg-relay-danger/10 px-3 py-2 text-[12.5px] text-relay-danger">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onArchive} disabled={pending}>
            {pending ? "Archiving…" : "Archive company"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
