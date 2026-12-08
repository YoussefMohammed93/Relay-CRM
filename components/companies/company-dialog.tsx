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
import { companyInput } from "@/lib/schemas/company";
import { createCompany, updateCompany } from "@/lib/actions/company";

type FormValues = z.input<typeof companyInput>;

export type CompanyDefaults = Partial<FormValues> & { id?: string };

const SIZE_LABEL: Record<string, string> = {
  SOLO: "Solo",
  SMALL: "Small (2-10)",
  MID: "Mid (11-50)",
  LARGE: "Large (51+)",
};

export function CompanyDialog({
  trigger,
  owners,
  company,
  defaultOwnerId,
}: {
  trigger: React.ReactElement;
  owners: { id: string; name: string }[];
  company?: CompanyDefaults;
  defaultOwnerId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const editing = Boolean(company?.id);

  const form = useForm<FormValues>({
    resolver: zodResolver(companyInput),
    defaultValues: {
      name: company?.name ?? "",
      domain: company?.domain ?? "",
      industry: company?.industry ?? "",
      size: company?.size ?? undefined,
      location: company?.location ?? "",
      ownerId: company?.ownerId ?? defaultOwnerId ?? "",
    },
  });

  const pending = form.formState.isSubmitting;

  React.useEffect(() => {
    if (!open) {
      setFormError(null);
      form.reset({
        name: company?.name ?? "",
        domain: company?.domain ?? "",
        industry: company?.industry ?? "",
        size: company?.size ?? undefined,
        location: company?.location ?? "",
        ownerId: company?.ownerId ?? defaultOwnerId ?? "",
      });
    }
  }, [open, company, defaultOwnerId, form]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const result = editing
      ? await updateCompany(company!.id!, values)
      : await createCompany(values);

    if (result.ok) {
      toast.success(editing ? "Company updated" : "Company created");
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
      <DialogContent className="border sm:max-w-xl text-relay-text-1" style={popupSurface}>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit company" : "New company"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Changes are saved to the workspace for everyone."
              : "Only the name is required. A domain makes inbound email match this account."}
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

          <Field label="Company name" htmlFor="company-name" error={form.formState.errors.name?.message}>
            <input
              id="company-name"
              className={`${inputClass} w-full`}
              placeholder="Helios Logistics"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Domain"
              htmlFor="company-domain"
              error={form.formState.errors.domain?.message}
              hint="helioslogistics.com"
            >
              <input
                id="company-domain"
                className={`${inputClass} w-full`}
                placeholder="helioslogistics.com"
                aria-invalid={Boolean(form.formState.errors.domain)}
                {...form.register("domain")}
              />
            </Field>

            <Field label="Industry" htmlFor="company-industry" error={form.formState.errors.industry?.message}>
              <input
                id="company-industry"
                className={`${inputClass} w-full`}
                placeholder="Logistics"
                {...form.register("industry")}
              />
            </Field>

            <Field label="Size" htmlFor="company-size" error={form.formState.errors.size?.message}>
              <FilterSelect
                ariaLabel="Company size"
                value={String(form.watch("size") ?? "")}
                onChange={(value) => {
                  form.setValue("size", (value || undefined) as FormValues["size"], { shouldDirty: true });
                  form.clearErrors("size");
                }}
                className="w-full"
                options={[
                  { value: "", label: "Not set" },
                  ...Object.entries(SIZE_LABEL).map(([value, label]) => ({ value, label })),
                ]}
              />
            </Field>

            <Field label="Location" htmlFor="company-location" error={form.formState.errors.location?.message}>
              <input
                id="company-location"
                className={`${inputClass} w-full`}
                placeholder="Cairo, EG"
                {...form.register("location")}
              />
            </Field>
          </div>

          <Field label="Owner" htmlFor="company-owner" error={form.formState.errors.ownerId?.message}>
            <FilterSelect
              ariaLabel="Owner"
              value={form.watch("ownerId") ?? ""}
              onChange={(value) => {
                form.setValue("ownerId", value, { shouldDirty: true });
                form.clearErrors("ownerId");
              }}
              className="w-full"
              options={[{ value: "", label: "Me" }, ...owners.map((owner) => ({ value: owner.id, label: owner.name }))]}
            />
          </Field>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              className={secondaryButtonClass}
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (editing ? "Saving…" : "Creating…") : editing ? "Save changes" : "Create company"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
