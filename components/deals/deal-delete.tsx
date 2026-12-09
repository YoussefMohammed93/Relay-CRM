"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { dangerButtonClass, popupSurface, secondaryButtonClass } from "@/components/ui/field";
import { deleteDeal } from "@/lib/actions/deal";

export function DealDelete({ dealId, title }: { dealId: string; title: string }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  async function remove() {
    setPending(true);
    const result = await deleteDeal(dealId);
    setPending(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("Deal deleted");
    setOpen(false);
    router.push("/deals");
    router.refresh();
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="outline" className={`${secondaryButtonClass} h-9 px-4`} />}
      >
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent className="border" style={popupSurface}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this deal?</AlertDialogTitle>
          <AlertDialogDescription>
            {title} and its activity will be removed. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="outline" className={`${secondaryButtonClass} h-9 px-4`} />}>
            Keep it
          </AlertDialogClose>
          <Button className={`h-9 px-4 ${dangerButtonClass}`} onClick={remove} disabled={pending}>
            {pending ? "Deleting…" : "Delete deal"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
