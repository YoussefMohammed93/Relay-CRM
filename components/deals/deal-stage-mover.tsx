"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { moveDealStage } from "@/lib/actions/deal";

/**
 * The same stage change the board's drag makes, as an explicit control: it is
 * the only way to move a deal from a keyboard or a screen reader, and the
 * fastest way on a phone.
 */
export function DealStageMover({
  dealId,
  stageId,
  stages,
  canMove,
}: {
  dealId: string;
  stageId: string;
  stages: { id: string; name: string; probability: number }[];
  canMove: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = React.useState(stageId);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => setValue(stageId), [stageId]);

  const dirty = value !== stageId;

  async function apply() {
    if (!dirty) return;
    setSaving(true);
    const result = await moveDealStage(dealId, value);
    setSaving(false);

    if (!result.ok) {
      setValue(stageId);
      toast.error(result.error);
      return;
    }

    const stage = stages.find((entry) => entry.id === value);
    toast.success(`Moved to ${stage?.name ?? "the new stage"}`);
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <FilterSelect
        ariaLabel="Move deal to stage"
        value={value}
        onChange={setValue}
        disabled={!canMove || saving}
        className="w-full min-w-[160px] sm:w-auto"
        options={stages.map((stage) => ({ value: stage.id, label: stage.name }))}
      />
      <Button className="h-9 shrink-0 px-4" onClick={apply} disabled={!dirty || saving || !canMove}>
        {saving ? "Moving…" : "Move"}
      </Button>
    </div>
  );
}
