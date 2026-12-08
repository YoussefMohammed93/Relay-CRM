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
import { contactInput } from "@/lib/schemas/contact";
import { createContact, updateContact } from "@/lib/actions/contact";

type FormValues = z.input<typeof contactInput>;

export type ContactDefaults = Partial<FormValues> & { id?: string };

const SOURCE_LABEL: Record<string, string> = {
  INBOUND: "Inbound",
  REFERRAL: "Referral",
  OUTBOUND: "Outbound",
  EVENT: "Event",
  OTHER: "Other",
};

export function ContactDialog({
  trigger,
  owners,
  companies,
  contact,
  defaultOwnerId,
  defaultCompanyId,
}: {
  trigger: React.ReactElement;
  owners: { id: string; name: string }[];
  companies: { id: string; name: string }[];
  contact?: ContactDefaults;
  defaultOwnerId?: string;
  defaultCompanyId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const editing = Boolean(contact?.id);

  const defaults = React.useMemo(
    () => ({
      firstName: contact?.firstName ?? "",
      lastName: contact?.lastName ?? "",
      email: contact?.email ?? "",
      phone: contact?.phone ?? "",
      title: contact?.title ?? "",
      companyId: contact?.companyId ?? defaultCompanyId ?? "",
      ownerId: contact?.ownerId ?? defaultOwnerId ?? "",
      source: contact?.source ?? undefined,
    }),
    [contact, defaultCompanyId, defaultOwnerId],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(contactInput),
    defaultValues: defaults,
  });

  const pending = form.formState.isSubmitting;

  React.useEffect(() => {
    if (!open) {
      setFormError(null);
      form.reset(defaults);
    }
  }, [open, defaults, form]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const result = editing ? await updateContact(contact!.id!, values) : await createContact(values);

    if (result.ok) {
      toast.success(editing ? "Contact updated" : "Contact created");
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
          <DialogTitle>{editing ? "Edit contact" : "New contact"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Changes are saved to the workspace for everyone."
              : "Name and email are required. Everything else can wait."}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" htmlFor="contact-first" error={form.formState.errors.firstName?.message}>
              <input
                id="contact-first"
                className={`${inputClass} w-full`}
                placeholder="Sara"
                aria-invalid={Boolean(form.formState.errors.firstName)}
                {...form.register("firstName")}
              />
            </Field>

            <Field label="Last name" htmlFor="contact-last" error={form.formState.errors.lastName?.message}>
              <input
                id="contact-last"
                className={`${inputClass} w-full`}
                placeholder="Adel"
                aria-invalid={Boolean(form.formState.errors.lastName)}
                {...form.register("lastName")}
              />
            </Field>
          </div>

          <Field label="Email" htmlFor="contact-email" error={form.formState.errors.email?.message}>
            <input
              id="contact-email"
              type="email"
              inputMode="email"
              className={`${inputClass} w-full`}
              placeholder="sara@helioslogistics.com"
              aria-invalid={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" htmlFor="contact-phone" error={form.formState.errors.phone?.message}>
              <input
                id="contact-phone"
                type="tel"
                inputMode="tel"
                className={`${inputClass} w-full`}
                placeholder="+20 100 000 0000"
                {...form.register("phone")}
              />
            </Field>

            <Field label="Job title" htmlFor="contact-title" error={form.formState.errors.title?.message}>
              <input
                id="contact-title"
                className={`${inputClass} w-full`}
                placeholder="Operations lead"
                {...form.register("title")}
              />
            </Field>

            <Field label="Company" htmlFor="contact-company" error={form.formState.errors.companyId?.message}>
              <select id="contact-company" className={`${selectClass} w-full`} {...form.register("companyId")}>
                <option value="">No company</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Source" htmlFor="contact-source" error={form.formState.errors.source?.message}>
              <select id="contact-source" className={`${selectClass} w-full`} {...form.register("source")}>
                <option value="">Not set</option>
                {Object.entries(SOURCE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Owner" htmlFor="contact-owner" error={form.formState.errors.ownerId?.message}>
            <select id="contact-owner" className={`${selectClass} w-full`} {...form.register("ownerId")}>
              <option value="">Me</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </Field>

          <DialogFooter className="mt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (editing ? "Saving…" : "Creating…") : editing ? "Save changes" : "Create contact"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
