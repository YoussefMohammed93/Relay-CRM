"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PencilSimple, Plus } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, inputClass, popupSurface, secondaryButtonClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";
import { createTask, updateTask } from "@/lib/actions/task";
import type { DealOption } from "@/lib/queries/task";

export type TaskDraft = {
  id: string;
  title: string;
  dueAt: string | null;
  priority: string;
  ownerId: string;
  dealId: string | null;
};

const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

/** yyyy-mm-dd in local time, the shape the actions take. */
function toInputDate(value: Date | string | null): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Create or edit a task. Same dialog for both, so the two paths can never drift
 * apart, and built from the same field kit as the deal, contact and company
 * dialogs.
 */
export function TaskDialog({
  mode,
  task,
  owners,
  deals,
  viewerId,
  trigger,
}: {
  mode: "create" | "edit";
  task?: TaskDraft;
  owners: { id: string; name: string }[];
  deals: DealOption[];
  viewerId: string;
  trigger?: React.ReactElement;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [form, setForm] = React.useState({
    title: task?.title ?? "",
    dueAt: toInputDate(task?.dueAt ?? null),
    priority: task?.priority ?? "MEDIUM",
    ownerId: task?.ownerId ?? viewerId,
    dealId: task?.dealId ?? "",
  });

  // reopening after an edit shows what is stored, not what was typed last time
  React.useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm({
      title: task?.title ?? "",
      dueAt: toInputDate(task?.dueAt ?? null),
      priority: task?.priority ?? "MEDIUM",
      ownerId: task?.ownerId ?? viewerId,
      dealId: task?.dealId ?? "",
    });
  }, [open, task?.title, task?.dueAt, task?.priority, task?.ownerId, task?.dealId, viewerId]);

  const save = () => {
    setErrors({});
    startTransition(async () => {
      const result = mode === "create" ? await createTask(form) : await updateTask(task!.id, form);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      toast.success(mode === "create" ? "Task created" : "Task saved");
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ??
          (
            <Button size="sm">
              <Plus size={14} /> New task
            </Button>
          )
        }
      />
      <DialogContent className="border text-relay-text-1 sm:max-w-md" style={popupSurface}>
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "New task" : "Edit task"}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <Field label="Task" htmlFor="task-dialog-title" error={errors.title}>
            <input
              id="task-dialog-title"
              className={inputClass}
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              autoFocus
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Due" htmlFor="task-dialog-due">
              <DatePicker
                id="task-dialog-due"
                ariaLabel="Due date"
                value={form.dueAt}
                onChange={(dueAt) => setForm((current) => ({ ...current, dueAt }))}
              />
            </Field>
            <Field label="Priority" htmlFor="task-dialog-priority" error={errors.priority}>
              <FilterSelect
                ariaLabel="Priority"
                value={form.priority}
                onChange={(priority) => setForm((current) => ({ ...current, priority }))}
                options={PRIORITIES}
                className="h-9 w-full text-[13px]"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Owner" htmlFor="task-dialog-owner" error={errors.ownerId}>
              <FilterSelect
                ariaLabel="Owner"
                value={form.ownerId}
                onChange={(ownerId) => setForm((current) => ({ ...current, ownerId }))}
                options={owners.map((owner) => ({ value: owner.id, label: owner.name }))}
                className="h-9 w-full text-[13px]"
              />
            </Field>
            <Field label="Linked to" htmlFor="task-dialog-deal" error={errors.dealId}>
              <FilterSelect
                ariaLabel="Linked deal"
                value={form.dealId}
                onChange={(dealId) => setForm((current) => ({ ...current, dealId }))}
                options={[{ value: "", label: "No record" }, ...deals.map((deal) => ({ value: deal.id, label: deal.label }))]}
                className="h-9 w-full text-[13px]"
              />
            </Field>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" onClick={() => setOpen(false)} disabled={pending} className={secondaryButtonClass}>
            Cancel
          </Button>
          <Button type="button" onClick={save} disabled={pending}>
            {pending ? "Saving" : mode === "create" ? "Create task" : "Save task"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** The pencil that opens the same dialog for a row that already exists. */
export function EditTaskButton({
  task,
  owners,
  deals,
  viewerId,
  title,
}: {
  task: TaskDraft;
  owners: { id: string; name: string }[];
  deals: DealOption[];
  viewerId: string;
  title: string;
}) {
  return (
    <TaskDialog
      mode="edit"
      task={task}
      owners={owners}
      deals={deals}
      viewerId={viewerId}
      trigger={
        <Button size="sm" className={secondaryButtonClass} aria-label={`Edit ${title}`}>
          <PencilSimple size={13} />
        </Button>
      }
    />
  );
}
