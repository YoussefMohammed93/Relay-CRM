"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, CheckCircle } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { secondaryButtonClass } from "@/components/ui/field";
import { setTaskDone } from "@/lib/actions/task";

/** One control, one write: close the task or put it back on the pile. */
export function TaskDoneButton({ id, done }: { id: string; done: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  return (
    <Button
      size="sm"
      disabled={pending}
      className={done ? secondaryButtonClass : undefined}
      onClick={() =>
        startTransition(async () => {
          const result = await setTaskDone(id, !done);
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(done ? "Task reopened" : "Task marked done");
          router.refresh();
        })
      }
    >
      {done ? <Check size={14} /> : <CheckCircle size={14} />}
      {done ? "Done" : "Mark done"}
    </Button>
  );
}
