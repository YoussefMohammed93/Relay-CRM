import type { Role } from "@/lib/generated/prisma/enums";

export type Action =
  | "deal:create"
  | "deal:update"
  | "deal:delete"
  | "contact:create"
  | "contact:update"
  | "company:create"
  | "company:update"
  | "pipeline:manage"
  | "team:manage"
  | "demo:control";

export type Actor = { id: string; role: Role };

type Resource = { ownerId?: string | null };

/**
 * One place for the permission matrix in section 2.1 of the PRD.
 * ADMIN can do everything. A REP can work their own records and cannot
 * delete deals, change the pipeline, manage the team or control the demo run.
 */
export function can(actor: Actor, action: Action, resource?: Resource): boolean {
  if (actor.role === "ADMIN") return true;

  switch (action) {
    case "deal:delete":
    case "pipeline:manage":
    case "team:manage":
    case "demo:control":
      return false;
    case "deal:create":
    case "contact:create":
    case "company:create":
      return true;
    case "deal:update":
    case "contact:update":
    case "company:update":
      return resource?.ownerId === undefined || resource.ownerId === actor.id;
  }
}
