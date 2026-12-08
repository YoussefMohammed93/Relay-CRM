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
import { Field, inputClass, popupSurface, selectClass } from "@/components/ui/field";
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
              <select id="deal-company" className={`${selectClass} w-full`} {...form.register("companyId")}>
                <option value="">Pick a company</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Contact" htmlFor="deal-contact" error={form.formState.errors.contactId?.message}>
              <select id="deal-contact" className={`${selectClass} w-full`} {...form.register("contactId")}>
                <option value="">No contact</option>
                {contactOptions.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name}
                  </option>
                ))}
              </select>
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
                className={`${inputClass} w-full`}
                {...form.register("closeDate")}
              />
            </Field>

            <Field
              label="Stage"
              htmlFor="deal-stage"
              error={form.formState.errors.stageId?.message}
              hint={stage ? `${stage.probability}% probability` : undefined}
            >
              <select id="deal-stage" className={`${selectClass} w-full`} {...form.register("stageId")}>
                {stages.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Owner" htmlFor="deal-owner" error={form.formState.errors.ownerId?.message}>
              <select id="deal-owner" className={`${selectClass} w-full`} {...form.register("ownerId")}>
                <option value="">Me</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <DialogFooter className="mt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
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
