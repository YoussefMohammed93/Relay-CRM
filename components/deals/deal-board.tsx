"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  closestCorners,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { ArrowSquareOut, Check, DotsThree } from "@phosphor-icons/react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { menuSurface } from "@/components/ui/field";
import { formatDay, formatMoney, initials, timeAgo } from "@/lib/format";
import { moveDealStage } from "@/lib/actions/deal";
import type { DealCardData, PipelineStage } from "@/lib/queries/deal";
import { cn } from "@/lib/utils";

/**
 * The board. One DndContext around every column, the columns are droppables and
 * the cards are draggables, so a move is a stage change on the deal rather than
 * a position inside a column.
 *
 * A mouse drag needs five pixels of movement before it starts, so a click still
 * opens the deal. A touch drag needs a short press first, so a swipe scrolls the
 * page instead of throwing a card across the board.
 */
export function DealBoard({
  stages,
  deals,
  canMove,
  currency,
}: {
  stages: PipelineStage[];
  deals: DealCardData[];
  canMove: boolean;
  currency: string;
}) {
  const router = useRouter();
  const [items, setItems] = React.useState(deals);
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dragWidth, setDragWidth] = React.useState<number | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const dragEndedAt = React.useRef(0);

  React.useEffect(() => setItems(deals), [deals]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  const move = React.useCallback(
    async (dealId: string, stageId: string) => {
      const deal = items.find((item) => item.id === dealId);
      const stage = stages.find((entry) => entry.id === stageId);
      if (!deal || !stage || deal.stageId === stageId || !canMove) return;

      const previous = items;
      setItems((current) =>
        current.map((item) =>
          item.id === dealId
            ? {
                ...item,
                stageId: stage.id,
                stageName: stage.name,
                probability: stage.probability,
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
    },
    [items, stages, canMove, router],
  );

  function onDragStart(event: DragStartEvent) {
    setDraggingId(String(event.active.id));
    setDragWidth(event.active.rect.current.initial?.width ?? null);
  }

  function onDragEnd(event: DragEndEvent) {
    dragEndedAt.current = Date.now();
    setDraggingId(null);
    if (!event.over) return;
    void move(String(event.active.id), String(event.over.id));
  }

  // A drag finishes with a click on the card it started from; that click must
  // not also navigate to the deal.
  const open = React.useCallback(
    (id: string) => {
      if (Date.now() - dragEndedAt.current < 250) return;
      router.push(`/deals/${id}`);
    },
    [router],
  );

  const draggingDeal = draggingId ? items.find((item) => item.id === draggingId) ?? null : null;

  return (
    <DndContext
      id="deals-board"
      sensors={sensors}
      collisionDetection={closestCorners}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-3 lg:overflow-x-auto lg:pb-2">
        {stages.map((stage) => (
          <BoardColumn
            key={stage.id}
            currency={currency}
            stage={stage}
            stages={stages}
            deals={items.filter((item) => item.stageId === stage.id)}
            canMove={canMove}
            pendingId={pendingId}
            onOpen={open}
            onMove={move}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null} style={dragWidth ? { width: dragWidth } : undefined}>
        {draggingDeal ? (
          <div className="deal-card deal-card-dragging w-full rounded-2xl px-3 py-2.5 shadow-2xl">
            <p className="line-clamp-2 text-[13px] font-medium leading-snug text-relay-text-1">
              {draggingDeal.title}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-relay-text-3">{draggingDeal.companyName}</p>
            <p className="mt-2 text-[12.5px] font-semibold tabular-nums text-relay-text-1">
              {formatMoney(draggingDeal.amount, currency)}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  stage,
  stages,
  deals,
  canMove,
  currency,
  pendingId,
  onOpen,
  onMove,
}: {
  stage: PipelineStage;
  stages: PipelineStage[];
  deals: DealCardData[];
  canMove: boolean;
  currency: string;
  pendingId: string | null;
  onOpen: (id: string) => void;
  onMove: (dealId: string, stageId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id, disabled: !canMove });
  const total = deals.reduce((sum, deal) => sum + deal.amount, 0);

  return (
    <section
      ref={setNodeRef}
      aria-label={`${stage.name}, ${deals.length} ${deals.length === 1 ? "deal" : "deals"}`}
      className={cn(
        "flex flex-col gap-2 rounded-2xl border border-relay-hairline-soft bg-relay-card-fill md:bg-relay-card-fill-md p-2 transition-colors",
        "lg:w-[268px] lg:shrink-0",
        isOver && canMove && "border-relay-accent/45 ring-1 ring-relay-accent/35",
      )}
    >
      <header className="flex items-start justify-between gap-2 px-1 pt-0.5">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-relay-text-1">
            <span
              aria-hidden
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                stage.isWon ? "bg-relay-success" : stage.isClosed ? "bg-relay-text-3" : "bg-relay-accent",
              )}
            />
            <span className="truncate">{stage.name}</span>
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-relay-text-3">
            {formatMoney(total, currency)} · {stage.probability}%
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-relay-hairline px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums text-relay-text-2">
          {deals.length}
        </span>
      </header>

      <div className="flex flex-col gap-2">
        {deals.map((deal) => (
          <DealCard
            key={deal.id}
                currency={currency}
            deal={deal}
            stages={stages}
            canMove={canMove}
            pending={pendingId === deal.id}
            onOpen={onOpen}
            onMove={onMove}
          />
        ))}
        {deals.length === 0 ? (
          <p className="rounded-xl border border-dashed border-relay-hairline-soft px-3 py-6 text-center text-[11.5px] text-relay-text-3">
            {canMove ? "Drop a deal here" : "No deals in this stage"}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function DealCard({
  deal,
  stages,
  canMove,
  currency,
  pending,
  onOpen,
  onMove,
}: {
  deal: DealCardData;
  stages: PipelineStage[];
  canMove: boolean;
  currency: string;
  pending: boolean;
  onOpen: (id: string) => void;
  onMove: (dealId: string, stageId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
    disabled: !canMove,
  });

  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : {};

  const otherStages = stages.filter((stage) => stage.id !== deal.stageId);

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      aria-label={`${deal.title}, ${deal.companyName}, ${formatMoney(deal.amount, currency)}`}
      className={cn(
        "deal-card group/card relative rounded-2xl px-3 py-2.5 outline-none transition-opacity",
        "focus-visible:ring-2 focus-visible:ring-relay-accent/60",
        canMove && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-30",
        pending && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-[13px] font-medium leading-snug text-relay-text-1 group-hover/card:text-relay-hover-text">
          {deal.title}
        </p>

        <div
          className="-mr-1 -mt-0.5 flex shrink-0 items-center gap-0.5"
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          {/* an explicit way in, so a drag and a click never share a target */}
          <button
            type="button"
            aria-label={`Open ${deal.title}`}
            onClick={() => onOpen(deal.id)}
            className="grid size-6 cursor-pointer place-items-center rounded-lg text-relay-text-3 transition-colors hover:bg-relay-raised-hover hover:text-relay-hover-text sm:opacity-0 sm:group-hover/card:opacity-100 sm:focus-visible:opacity-100"
          >
            <ArrowSquareOut size={15} />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label={`Actions for ${deal.title}`}
                  className="grid size-6 cursor-pointer place-items-center rounded-lg text-relay-text-3 transition-colors hover:bg-relay-raised-hover hover:text-relay-hover-text sm:opacity-0 sm:group-hover/card:opacity-100 sm:focus-visible:opacity-100"
                >
                  <DotsThree size={16} weight="bold" />
                </button>
              }
            />
            <DropdownMenuContent
              align="end"
              sideOffset={6}
              className="w-56 rounded-2xl border p-1 text-relay-text-1"
              style={menuSurface}
            >
              <DropdownMenuItem
                onClick={() => onOpen(deal.id)}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[13px] text-relay-text-2 data-[highlighted]:bg-relay-raised-hover data-[highlighted]:text-relay-hover-text"
              >
                <ArrowSquareOut size={15} /> Open deal
              </DropdownMenuItem>
              {canMove && otherStages.length ? (
                <DropdownMenuGroup>
                  <DropdownMenuSeparator className="my-1 bg-relay-hairline-soft" />
                  <DropdownMenuLabel className="px-2 py-1 text-[10.5px] uppercase tracking-[0.12em] text-relay-text-3">
                    Move to
                  </DropdownMenuLabel>
                  {otherStages.map((stage) => (
                    <DropdownMenuItem
                      key={stage.id}
                      onClick={() => onMove(deal.id, stage.id)}
                      className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[13px] text-relay-text-2 data-[highlighted]:bg-relay-raised-hover data-[highlighted]:text-relay-hover-text"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-1.5 rounded-full",
                          stage.isWon ? "bg-relay-success" : stage.isClosed ? "bg-relay-text-3" : "bg-relay-accent",
                        )}
                      />
                      {stage.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              ) : (
                <DropdownMenuItem
                  disabled
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[13px] text-relay-text-3"
                >
                  <Check size={15} /> Only admins move deals
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <p className="mt-0.5 truncate text-[11.5px] text-relay-text-2">{deal.companyName}</p>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold tabular-nums text-relay-text-1">
          {formatMoney(deal.amount, currency)}
        </span>
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-relay-text-3">
          <span className="truncate">
            {deal.closeDate ? `Closes ${formatDay(deal.closeDate)}` : timeAgo(deal.lastActivityAt)}
          </span>
          <Avatar className="size-5 shrink-0">
            <AvatarFallback className="text-[9px]">{initials(deal.ownerName ?? "—")}</AvatarFallback>
          </Avatar>
        </span>
      </div>
    </article>
  );
}
