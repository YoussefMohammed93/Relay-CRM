"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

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
import { Field, inputClass, popupSurface, secondaryButtonClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";
import { dealInput } from "@/lib/schemas/deal";
import { createDeal, updateDeal } from "@/lib/actions/deal";

type FormValues = z.input<typeof dealInput>;

export type DealDefaults = {
  id?: string;
  title?: string;
  companyId?: string;
  contactId?: string;
  stageId?: string;
  ownerId?: string;
  amount?: string;
  closeDate?: string;
};

/**
 * One dialog for a new deal and for editing an existing one: same fields, same
 * validation, same footer. The body scrolls inside a capped height, so a phone
 * in landscape still reaches the buttons.
 */
export function DealDialog({
  trigger,
  companies,
  contacts,
  stages,
  owners,
  defaults,
  defaultStageId,
  defaultOwnerId,
}: {
  trigger: React.ReactElement;
  companies: { id: string; name: string }[];
  contacts: { id: string; name: string; companyId: string | null }[];
  stages: { id: string; name: string; probability: number; isClosed: boolean; isWon: boolean }[];
  owners: { id: string; name: string }[];
  /** Present `id` to edit that deal; omit it to create one. */
  defaults?: DealDefaults;
  defaultStageId?: string;
  defaultOwnerId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const editing = Boolean(defaults?.id);

  const openStages = stages.filter((stage) => !stage.isClosed);
  const fallbackStage = openStages[0] ?? stages[0];

  const initial = React.useMemo<FormValues>(
    () => ({
      title: defaults?.title ?? "",
      companyId: defaults?.companyId ?? "",
      contactId: defaults?.contactId ?? "",
      stageId: defaults?.stageId ?? defaultStageId ?? fallbackStage?.id ?? "",
      amount: defaults?.amount ?? "",
      closeDate: defaults?.closeDate ?? "",
      ownerId: defaults?.ownerId ?? defaultOwnerId ?? "",
    }),
    [defaults, defaultStageId, defaultOwnerId, fallbackStage?.id],
  );

  const form = useForm<FormValues>({ resolver: zodResolver(dealInput), defaultValues: initial });
  const pending = form.formState.isSubmitting;
  const companyId = form.watch("companyId");
  const stageId = form.watch("stageId");

  const contactOptions = contacts.filter((contact) => !companyId || contact.companyId === companyId);
  const stage = stages.find((entry) => entry.id === stageId);

  React.useEffect(() => {
    if (!open) {
      setFormError(null);
      form.reset(initial);
    }
  }, [open, initial, form]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const result = editing ? await updateDeal(defaults!.id!, values) : await createDeal(values);

    if (result.ok) {
      toast.success(editing ? "Deal updated" : "Deal created");
      setOpen(false);
      router.refresh();
      return;
    }

    setFormError(result.error);
    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      form.setError(field as keyof FormValues, { message });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col gap-0 overflow-hidden border p-0 text-relay-text-1 sm:max-w-xl"
        style={popupSurface}
      >
        <DialogHeader className="shrink-0 border-b border-relay-hairline-soft px-6 py-4 pr-14">
          <DialogTitle>{editing ? "Edit deal" : "New deal"}</DialogTitle>
          <DialogDescription className="text-relay-text-3">
            {editing
              ? "The stage sets the probability and the status. Changes are saved for everyone."
              : "The stage sets the probability. You can drag it across the board afterwards."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col" noValidate>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-6 py-4">
            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-relay-danger/30 bg-relay-danger/10 px-3 py-2 text-[12.5px] text-relay-danger"
              >
                {formError}
              </p>
            ) : null}

            <Field label="Deal name" htmlFor="deal-title" error={form.formState.errors.title?.message}>
              <input
                id="deal-title"
                className={`${inputClass} w-full`}
                placeholder="Helios fleet tracking renewal"
                aria-invalid={Boolean(form.formState.errors.title)}
                {...form.register("title")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company" htmlFor="deal-company" error={form.formState.errors.companyId?.message}>
                <FilterSelect
                  ariaLabel="Company"
                  value={String(form.watch("companyId") ?? "")}
                  onChange={(value) => {
                    form.setValue("companyId", value as FormValues["companyId"], { shouldDirty: true });
                    form.clearErrors("companyId");
                  }}
                  className="w-full"
                  options={[
                    { value: "", label: "Pick a company" },
                    ...companies.map((company) => ({ value: company.id, label: company.name })),
                  ]}
                />
              </Field>

              <Field label="Contact" htmlFor="deal-contact" error={form.formState.errors.contactId?.message}>
                <FilterSelect
                  ariaLabel="Contact"
                  value={String(form.watch("contactId") ?? "")}
                  onChange={(value) => {
                    form.setValue("contactId", (value || undefined) as FormValues["contactId"], { shouldDirty: true });
                    form.clearErrors("contactId");
                  }}
                  className="w-full"
                  options={[
                    { value: "", label: "No contact" },
                    ...contactOptions.map((contact) => ({ value: contact.id, label: contact.name })),
                  ]}
                />
              </Field>

              <Field label="Amount (USD)" htmlFor="deal-amount" error={form.formState.errors.amount?.message}>
                <input
                  id="deal-amount"
                  inputMode="decimal"
                  className={`${inputClass} w-full tabular-nums`}
                  placeholder="24,000"
                  aria-invalid={Boolean(form.formState.errors.amount)}
                  {...form.register("amount")}
                />
              </Field>

              <Field
                label="Close date"
                htmlFor="deal-close"
                error={form.formState.errors.closeDate?.message}
                hint="Optional"
              >
                <input
                  id="deal-close"
                  type="date"
                  className={`${inputClass} w-full [color-scheme:dark]`}
                  {...form.register("closeDate")}
                />
              </Field>

              <Field
                label="Stage"
                htmlFor="deal-stage"
                error={form.formState.errors.stageId?.message}
                hint={stage ? `${stage.probability}% probability` : undefined}
              >
                <FilterSelect
                  ariaLabel="Stage"
                  value={String(form.watch("stageId") ?? "")}
                  onChange={(value) => {
                    form.setValue("stageId", value as FormValues["stageId"], { shouldDirty: true });
                    form.clearErrors("stageId");
                  }}
                  className="w-full"
                  options={stages.map((option) => ({ value: option.id, label: option.name }))}
                />
              </Field>

              <Field label="Owner" htmlFor="deal-owner" error={form.formState.errors.ownerId?.message}>
                <FilterSelect
                  ariaLabel="Owner"
                  value={String(form.watch("ownerId") ?? "")}
                  onChange={(value) => {
                    form.setValue("ownerId", (value || undefined) as FormValues["ownerId"], { shouldDirty: true });
                    form.clearErrors("ownerId");
                  }}
                  className="w-full"
                  options={[
                    { value: "", label: "Me" },
                    ...owners.map((owner) => ({ value: owner.id, label: owner.name })),
                  ]}
                />
              </Field>
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t border-relay-hairline-soft px-6 py-4">
            <Button
              type="button"
              className={`${secondaryButtonClass} h-9 px-4`}
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-9 px-4" disabled={pending}>
              {pending ? (editing ? "Saving…" : "Creating…") : editing ? "Save changes" : "Create deal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
