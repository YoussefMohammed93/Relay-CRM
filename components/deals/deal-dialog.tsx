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
import { createDeal } from "@/lib/actions/deal";

type FormValues = z.input<typeof dealInput>;

export type DealDefaults = {
  title?: string;
  companyId?: string;
  contactId?: string;
  stageId?: string;
  ownerId?: string;
  amount?: string;
  closeDate?: string;
};

export function DealDialog({
  trigger,
  companies,
  contacts,
  stages,
  owners,
  defaults,
}: {
  trigger: React.ReactElement;
  companies: { id: string; name: string }[];
  contacts: { id: string; name: string; companyId: string | null }[];
  stages: { id: string; name: string; probability: number; isClosed: boolean; isWon: boolean }[];
  owners: { id: string; name: string }[];
  defaults?: DealDefaults;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const openStages = stages.filter((stage) => !stage.isClosed);
  const firstStage = openStages[0] ?? stages[0];

  const initial = React.useMemo<FormValues>(
    () => ({
      title: defaults?.title ?? "",
      companyId: defaults?.companyId ?? "",
      contactId: defaults?.contactId ?? "",
      stageId: defaults?.stageId ?? firstStage?.id ?? "",
      amount: defaults?.amount ?? "",
      closeDate: defaults?.closeDate ?? "",
      ownerId: defaults?.ownerId ?? "",
    }),
    [defaults, firstStage?.id],
  );

  const form = useForm<FormValues>({ resolver: zodResolver(dealInput), defaultValues: initial });
  const pending = form.formState.isSubmitting;
  const companyId = form.watch("companyId");
  const stageId = form.watch("stageId");

  const contactOptions = contacts.filter(
    (contact) => !companyId || contact.companyId === companyId,
  );
  const stage = stages.find((s) => s.id === stageId);

  React.useEffect(() => {
    if (!open) {
      setFormError(null);
      form.reset(initial);
    }
  }, [open, initial, form]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const result = await createDeal(values);
    if (result.ok) {
      toast.success("Deal created");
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
      <DialogContent className="border text-relay-text-1 sm:max-w-xl" style={popupSurface}>
        <DialogHeader>
          <DialogTitle>New deal</DialogTitle>
          <DialogDescription>
            The stage sets the probability. You can move it on the board later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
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
                className="w-full bg-relay-raised"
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
                className="w-full bg-relay-raised"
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
                className="w-full bg-relay-raised"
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
                className="w-full bg-relay-raised"
                options={[{ value: "", label: "Me" }, ...owners.map((owner) => ({ value: owner.id, label: owner.name }))]}
              />
            </Field>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" onClick={() => setOpen(false)} disabled={pending} className={secondaryButtonClass}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create deal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
