"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { popupSurface, secondaryButtonClass } from "@/components/ui/field";
import { SettingsSection } from "@/components/settings/section";
import { resetDemoData } from "@/lib/actions/settings";

export function DataSection() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  const reset = () => {
    startTransition(async () => {
      const result = await resetDemoData();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success("Demo data reset");
      router.refresh();
    });
  };

  return (
    <SettingsSection
      title="Data"
      description="Put the workspace back to the seeded demo: the same companies, contacts, deals, tasks and inbox it started with."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] leading-relaxed text-relay-text-3">
          Every record in the workspace is replaced. Your account and password stay as they are.
        </p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button size="sm" className={secondaryButtonClass}>
                <ArrowCounterClockwise size={14} /> Reset demo data
              </Button>
            }
          />
          <DialogContent className="border text-relay-text-1 sm:max-w-md" style={popupSurface}>
            <DialogHeader>
              <DialogTitle>Reset the demo data?</DialogTitle>
            </DialogHeader>
            <p className="text-[13px] leading-relaxed text-relay-text-2">
              This deletes every company, contact, deal, activity, task and message in the workspace and lays the
              seeded set down again. It cannot be undone.
            </p>
            {pending ? (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-relay-text-3">
                <span className="size-3 animate-spin rounded-full border-2 border-relay-hairline border-t-relay-accent" />
                Laying the seeded workspace back down. This takes a few seconds.
              </p>
            ) : null}
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" onClick={() => setOpen(false)} disabled={pending} className={secondaryButtonClass}>
                Cancel
              </Button>
              <Button type="button" onClick={reset} disabled={pending}>
                {pending ? "Resetting" : "Reset data"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </SettingsSection>
  );
}
