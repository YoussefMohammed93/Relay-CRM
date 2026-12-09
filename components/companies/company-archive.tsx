"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { popupSurface, secondaryButtonClass } from "@/components/ui/field";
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
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            className="h-9 px-4 text-relay-text-2 hover:border-relay-danger/40 hover:text-relay-danger"
            disabled={Boolean(disabledReason)}
            title={disabledReason ?? undefined}
          >
            Archive
          </Button>
        }
      />
      <AlertDialogContent className="border" style={popupSurface}>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            The company leaves every list. Its contacts and deals stay in the workspace, and an
            admin can restore it later.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p role="alert" className="rounded-xl border border-relay-danger/30 bg-relay-danger/10 px-3 py-2 text-[12.5px] text-relay-danger">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <Button variant="outline" className={secondaryButtonClass} onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
          <Button
            className="bg-relay-danger-strong text-relay-text-1 hover:bg-relay-danger-strong/90"
            onClick={onArchive}
            disabled={pending}
          >
            {pending ? "Archiving…" : "Archive company"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
