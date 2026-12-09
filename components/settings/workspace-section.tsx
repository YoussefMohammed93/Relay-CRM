"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, inputClass, secondaryButtonClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";
import { SettingsSection } from "@/components/settings/section";
import { createStage, deleteStage, moveStage, updateStage, updateWorkspace } from "@/lib/actions/settings";
import type { StageRow, WorkspaceSettings } from "@/lib/queries/settings";

const CURRENCIES = [
  { value: "USD", label: "USD · US dollar" },
  { value: "EUR", label: "EUR · Euro" },
  { value: "GBP", label: "GBP · Pound" },
  { value: "EGP", label: "EGP · Egyptian pound" },
  { value: "AED", label: "AED · Dirham" },
  { value: "SAR", label: "SAR · Riyal" },
];

export function WorkspaceSection({
  workspace,
  stages,
  canManage,
}: {
  workspace: WorkspaceSettings;
  stages: StageRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = React.useState(workspace);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [drafts, setDrafts] = React.useState(() =>
    Object.fromEntries(stages.map((stage) => [stage.id, { name: stage.name, probability: String(stage.probability) }])),
  );
  const [newStage, setNewStage] = React.useState({ name: "", probability: "50" });
  const [pending, startTransition] = React.useTransition();
  const [busy, setBusy] = React.useState<string | null>(null);

  const saveWorkspace = (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});
    startTransition(async () => {
      const result = await updateWorkspace(form);
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      toast.success("Workspace saved");
      router.refresh();
    });
  };

  const run = (key: string, work: () => Promise<{ ok: boolean; error?: string }>) => {
    setBusy(key);
    startTransition(async () => {
      const result = await work();
      setBusy(null);
      if (!result.ok) {
        toast.error(result.error ?? "That did not work.");
        return;
      }
      router.refresh();
    });
  };

  return (
    <SettingsSection
      title="Workspace"
      description="The name on the workspace, the currency deals are written in, and the stages a deal moves through."
    >
      <form onSubmit={saveWorkspace} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Company name" htmlFor="workspace-name" error={errors.companyName}>
            <input
              id="workspace-name"
              className={inputClass}
              value={form.companyName}
              onChange={(event) => setForm((current) => ({ ...current, companyName: event.target.value }))}
              disabled={!canManage}
            />
          </Field>
          <Field label="Currency" htmlFor="workspace-currency" error={errors.currency}>
            <FilterSelect
              ariaLabel="Currency"
              value={form.currency}
              onChange={(currency) => setForm((current) => ({ ...current, currency }))}
              options={CURRENCIES}
              disabled={!canManage}
              className="h-9 w-full text-[13px]"
            />
          </Field>
        </div>
        <div>
          <Button type="submit" size="sm" disabled={!canManage || pending}>
            {pending ? "Saving" : "Save workspace"}
          </Button>
        </div>
      </form>

      <div className="border-t border-relay-hairline-soft pt-4">
        <p className="text-[12.5px] font-medium text-relay-text-2">Deal stages</p>
        <p className="mt-0.5 text-[11.5px] text-relay-text-3">
          In order, left to right on the board. Probability is the default a deal takes when it lands in the stage.
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {stages.map((stage, index) => {
            const draft = drafts[stage.id] ?? { name: stage.name, probability: String(stage.probability) };
            const dirty = draft.name !== stage.name || draft.probability !== String(stage.probability);
            return (
              <li key={stage.id} className="flex flex-wrap items-center gap-2">
                <span className="w-6 shrink-0 text-[11.5px] tabular-nums text-relay-text-3">{index + 1}</span>
                <input
                  aria-label={`Name of stage ${index + 1}`}
                  className={`${inputClass} h-8 min-w-0 flex-1 sm:max-w-[240px]`}
                  value={draft.name}
                  onChange={(event) =>
                    setDrafts((current) => ({ ...current, [stage.id]: { ...draft, name: event.target.value } }))
                  }
                  disabled={!canManage}
                />
                <div className="flex w-[92px] shrink-0 items-center gap-1">
                  <input
                    aria-label={`Probability for stage ${index + 1}`}
                    type="number"
                    min={0}
                    max={100}
                    className={`${inputClass} h-8 w-full px-2 tabular-nums`}
                    value={draft.probability}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [stage.id]: { ...draft, probability: event.target.value } }))
                    }
                    disabled={!canManage}
                  />
                  <span className="text-[11.5px] text-relay-text-3">%</span>
                </div>
                <span className="text-[11.5px] tabular-nums text-relay-text-3">{stage.deals} deals</span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    className={secondaryButtonClass}
                    aria-label={`Save ${stage.name}`}
                    disabled={!canManage || !dirty || pending}
                    onClick={() =>
                      run(stage.id, () =>
                        updateStage({
                          id: stage.id,
                          name: draft.name,
                          probability: Number(draft.probability),
                        }),
                      )
                    }
                  >
                    Save
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className={secondaryButtonClass}
                    aria-label={`Move ${stage.name} up`}
                    disabled={!canManage || index === 0 || pending}
                    onClick={() => run(`up-${stage.id}`, () => moveStage(stage.id, "up"))}
                  >
                    <ArrowUp size={13} />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className={secondaryButtonClass}
                    aria-label={`Move ${stage.name} down`}
                    disabled={!canManage || index === stages.length - 1 || pending}
                    onClick={() => run(`down-${stage.id}`, () => moveStage(stage.id, "down"))}
                  >
                    <ArrowDown size={13} />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className={secondaryButtonClass}
                    aria-label={`Delete ${stage.name}`}
                    disabled={!canManage || pending || busy === `del-${stage.id}`}
                    onClick={() => run(`del-${stage.id}`, () => deleteStage(stage.id))}
                  >
                    <Trash size={13} />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            aria-label="New stage name"
            placeholder="New stage"
            className={`${inputClass} h-8 min-w-0 flex-1 sm:max-w-[240px]`}
            value={newStage.name}
            onChange={(event) => setNewStage((current) => ({ ...current, name: event.target.value }))}
            disabled={!canManage}
          />
          <div className="flex w-[92px] items-center gap-1">
            <input
              aria-label="New stage probability"
              type="number"
              min={0}
              max={100}
              className={`${inputClass} h-8 w-full px-2 tabular-nums`}
              value={newStage.probability}
              onChange={(event) => setNewStage((current) => ({ ...current, probability: event.target.value }))}
              disabled={!canManage}
            />
            <span className="text-[11.5px] text-relay-text-3">%</span>
          </div>
          <Button
            type="button"
            size="sm"
            className={secondaryButtonClass}
            disabled={!canManage || pending || !newStage.name.trim()}
            onClick={() =>
              run("add", async () => {
                const result = await createStage({
                  name: newStage.name,
                  probability: Number(newStage.probability),
                });
                if (result.ok) setNewStage({ name: "", probability: "50" });
                return result;
              })
            }
          >
            <Plus size={13} /> Add stage
          </Button>
        </div>
        {!canManage ? <p className="mt-2 text-[11.5px] text-relay-text-3">Only an admin can edit the pipeline.</p> : null}
      </div>
    </SettingsSection>
  );
}
