"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatMoney, formatDay, initials, timeAgo } from "@/lib/format";
import { moveDealStage } from "@/lib/actions/deal";
import type { DealListItem } from "@/lib/queries/deal";
import { cn } from "@/lib/utils";

type Stage = {
  id: string;
  name: string;
  probability: number;
  isClosed: boolean;
  isWon: boolean;
};

export function DealBoard({
  stages,
  deals,
  readOnlyReason,
  onOpenDeal,
}: {
  stages: Stage[];
  deals: DealListItem[];
  readOnlyReason?: string | null;
  onOpenDeal?: (id: string) => void;
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(deals);
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);

  React.useEffect(() => setItems(deals), [deals]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragStart(event: DragStartEvent) {
    setDragging(String(event.active.id));
  }

  async function onDragEnd(event: DragEndEvent) {
    setDragging(null);
    const dealId = String(event.active.id);
    const stageId = event.over ? String(event.over.id) : null;
    const deal = items.find((item) => item.id === dealId);
    if (!deal || !stageId || deal.stageId === stageId || readOnlyReason) return;

    const stage = stages.find((s) => s.id === stageId);
    if (!stage) return;

    const previous = items;
    setItems((current) =>
      current.map((item) =>
        item.id === dealId
          ? {
              ...item,
              stageId: stage.id,
              stageName: stage.name,
              stagePosition: stages.findIndex((s) => s.id === stage.id),
              isWon: stage.isWon,
              isClosed: stage.isClosed,
              status: stage.isWon ? "WON" : stage.isClosed ? "LOST" : "OPEN",
              lastActivityAt: new Date(),
            }
          : item,
      ),
    );
    setPendingId(dealId);

    const result = await moveDealStage(dealId, stageId);
    setPendingId(null);
    if (!result.ok) {
      setItems(previous);
      toast.error(result.error);
      return;
    }
    toast.success(`${deal.title} moved to ${stage.name}`);
    router.refresh();
  }

  const draggingDeal = dragging ? items.find((item) => item.id === dragging) ?? null : null;

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(230px,1fr))] lg:overflow-visible">
        {stages.map((stage) => (
          <BoardColumn
            key={stage.id}
            stage={stage}
            deals={items
              .filter((item) => item.stageId === stage.id)
              .sort((a, b) => b.lastActivityAt.getTime() - a.lastActivityAt.getTime())}
            pendingId={pendingId}
            readOnly={Boolean(readOnlyReason)}
            onOpenDeal={onOpenDeal}
          />
        ))}
      </div>

      <DragOverlay>
        {draggingDeal ? (
          <div className="glass glass-edge w-[230px] rounded-xl px-3 py-2.5 shadow-2xl">
            <p className="text-[13px] font-medium text-relay-text-1">{draggingDeal.title}</p>
            <p className="text-[11.5px] text-relay-text-3">{draggingDeal.companyName}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  stage,
  deals,
  pendingId,
  readOnly,
  onOpenDeal,
}: {
  stage: Stage;
  deals: DealListItem[];
  pendingId: string | null;
  readOnly: boolean;
  onOpenDeal?: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id, disabled: readOnly });
  const total = deals.reduce((sum, deal) => sum + deal.amount, 0);

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex w-[264px] shrink-0 snap-start flex-col gap-2 rounded-2xl border border-relay-hairline-soft bg-relay-surface/20 p-2 transition-colors lg:w-auto",
        isOver && "border-relay-accent/50 bg-relay-accent/5",
      )}
    >
      <header className="flex items-center justify-between px-1.5 pt-1">
        <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-relay-text-1">
          <span
            className={cn(
              "size-1.5 rounded-full",
              stage.isWon ? "bg-relay-success" : stage.isClosed ? "bg-relay-text-3" : "bg-relay-accent",
            )}
          />
          {stage.name}
        </span>
        <span className="text-[11.5px] tabular-nums text-relay-text-3">{deals.length}</span>
      </header>
      <p className="px-1.5 text-[11px] tabular-nums text-relay-text-3">{formatMoney(total)}</p>

      <div className="flex flex-col gap-2">
        {deals.map((deal) => (
          <BoardCard
            key={deal.id}
            deal={deal}
            pending={pendingId === deal.id}
            readOnly={readOnly}
            onOpen={onOpenDeal}
          />
        ))}
        {deals.length === 0 ? (
          <p className="rounded-xl border border-dashed border-relay-hairline-soft px-3 py-6 text-center text-[11.5px] text-relay-text-3">
            Nothing here
          </p>
        ) : null}
      </div>
    </section>
  );
}

function BoardCard({
  deal,
  pending,
  readOnly,
  onOpen,
}: {
  deal: DealListItem;
  pending: boolean;
  readOnly: boolean;
  onOpen?: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
    disabled: readOnly,
  });

  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : {};

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "glass glass-edge group cursor-grab rounded-xl px-3 py-2.5 transition-opacity active:cursor-grabbing",
        isDragging && "opacity-40",
        pending && "opacity-70",
        readOnly && "cursor-default",
      )}
      onClick={() => onOpen?.(deal.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen?.(deal.id);
      }}
    >
      <p className="text-[13px] font-medium leading-snug text-relay-text-1 group-hover:text-white">
        {deal.title}
      </p>
      <p className="mt-0.5 truncate text-[11.5px] text-relay-text-3">{deal.companyName}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold tabular-nums text-relay-text-1">
          {formatMoney(deal.amount)}
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-relay-text-3">
          {deal.closeDate ? formatDay(deal.closeDate) : timeAgo(deal.lastActivityAt)}
          <Avatar className="size-5">
            <AvatarFallback className="text-[9px]">{initials(deal.ownerName ?? "—")}</AvatarFallback>
          </Avatar>
        </span>
      </div>
    </article>
  );
}
