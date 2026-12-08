"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowSquareOut, Check, CheckCircle, Plus } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, inputClass, popupSurface, secondaryButtonClass } from "@/components/ui/field";
import { DatePicker } from "@/components/ui/date-picker";
import { FilterSelect } from "@/components/ui/filter-select";
import { assignMessage, createTaskFromMessage, setMessageHandled } from "@/lib/actions/email";

export function MessageActions({
  id,
  handled,
  assigneeId,
  assignees,
  dealId,
  dealTitle,
  subject,
  canAssign,
}: {
  id: string;
  handled: boolean;
  assigneeId: string | null;
  assignees: { id: string; name: string }[];
  dealId: string | null;
  dealTitle: string | null;
  subject: string;
  canAssign: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [taskOpen, setTaskOpen] = React.useState(false);
  const [taskTitle, setTaskTitle] = React.useState(subject);
  const [taskDue, setTaskDue] = React.useState("");
  const [taskPriority, setTaskPriority] = React.useState("MEDIUM");
  const [taskError, setTaskError] = React.useState<string | null>(null);

  const run = (action: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string) => {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(success);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          run(
            () => setMessageHandled(id, !handled),
            handled ? "Moved back to the open pile" : "Marked handled",
          )
        }
        className={handled ? secondaryButtonClass : undefined}
      >
        <CheckCircle size={14} weight={handled ? "fill" : "regular"} />
        {handled ? "Handled" : "Mark handled"}
      </Button>

      <div className="w-[168px]">
        <FilterSelect
          ariaLabel="Assignee"
          value={assigneeId ?? ""}
          onChange={(value) =>
            run(() => assignMessage(id, value || null), value ? "Message assigned" : "Assignment cleared")
          }
          options={[{ value: "", label: "Unassigned" }, ...assignees.map((user) => ({ value: user.id, label: user.name }))]}
          className="h-8 text-[12.5px]"
          disabled={!canAssign || pending}
        />
      </div>

      <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
        <DialogTrigger
          render={
            <Button size="sm" className={secondaryButtonClass} disabled={pending}>
              <Plus size={14} /> Create task
            </Button>
          }
        />
        <DialogContent className="border text-relay-text-1 sm:max-w-md" style={popupSurface}>
          <DialogHeader>
            <DialogTitle>New task</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field label="Task" htmlFor="task-title" error={taskError ?? undefined}>
              <input
                id="task-title"
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Due" htmlFor="task-due">
                <DatePicker
                  id="task-due"
                  ariaLabel="Due date"
                  value={taskDue}
                  onChange={setTaskDue}
                  placeholder="No date"
                />
              </Field>
              <Field label="Priority" htmlFor="task-priority">
                <FilterSelect
                  ariaLabel="Priority"
                  value={taskPriority}
                  onChange={setTaskPriority}
                  options={[
                    { value: "LOW", label: "Low" },
                    { value: "MEDIUM", label: "Medium" },
                    { value: "HIGH", label: "High" },
                  ]}
                  className="h-9 w-full text-[13px]"
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setTaskOpen(false)} disabled={pending} className={secondaryButtonClass}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={pending}
                onClick={() => {
                  setTaskError(null);
                  startTransition(async () => {
                    const result = await createTaskFromMessage({
                      emailId: id,
                      title: taskTitle,
                      dueAt: taskDue || undefined,
                      priority: taskPriority,
                    });
                    if (!result.ok) {
                      setTaskError(result.error);
                      return;
                    }
                    toast.success("Task created");
                    setTaskOpen(false);
                    router.refresh();
                  });
                }}
              >
                <Check size={14} /> Create task
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {dealId ? (
        <Button size="sm" nativeButton={false} className={secondaryButtonClass} render={<Link href={`/deals/${dealId}`} />}>
          <ArrowSquareOut size={14} /> {dealTitle ? "Open deal" : "Open deal"}
        </Button>
      ) : null}
    </div>
  );
}
