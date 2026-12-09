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
import { dangerButtonClass, popupSurface } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { archiveContact } from "@/lib/actions/contact";

export function ContactArchiveButton({
  id,
  name,
  disabledReason,
  className,
}: {
  id: string;
  name: string;
  disabledReason?: string | null;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onArchive() {
    setPending(true);
    setError(null);
    const result = await archiveContact(id);
    setPending(false);
    if (result.ok) {
      toast.success(`${name} archived`);
      setOpen(false);
      router.push("/contacts");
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
            variant="outline"
            size="sm"
            className={cn("text-relay-text-2 hover:border-relay-danger/40 hover:text-relay-danger", className)}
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
            The contact leaves every list. Their deals and history stay in the workspace, and an
            admin can restore them later.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-relay-danger/30 bg-relay-danger/10 px-3 py-2 text-[12.5px] text-relay-danger"
          >
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
            Cancel
          </Button>
          <Button className={dangerButtonClass} onClick={onArchive} disabled={pending}>
            {pending ? "Archiving…" : "Archive contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
