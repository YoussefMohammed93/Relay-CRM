import type { Role } from "@/lib/generated/prisma/enums";

export type Action =
  | "deal:create"
  | "deal:update"
  | "deal:delete"
  | "deal:reassign"
  | "contact:create"
  | "contact:update"
  | "contact:archive"
  | "company:create"
  | "company:update"
  | "company:archive"
  | "activity:create"
  | "email:handle"
  | "email:assign"
  | "profile:update"
  | "workspace:manage"
  | "task:create"
  | "task:done"
  | "pipeline:manage"
  | "team:manage"
  | "demo:control";

export type Actor = { id: string; role: Role; isDemo?: boolean };

/** The one sentence a visitor sees when the demo refuses a change. */
export const DEMO_READ_ONLY =
  "You are signed in to the demo account, so changes are not allowed. Sign in with the admin account to make changes.";

type Resource = { ownerId?: string | null };

/**
 * One place for the permission matrix in section 2.1 of the PRD.
 * ADMIN can do everything. A REP can work their own records and cannot
 * delete or archive records, reassign owners, change the pipeline, manage the
 * team or control the demo run.
 */
export function can(actor: Actor, action: Action, resource?: Resource): boolean {
  // Every action in this matrix mutates, so the demo workspace allows none of
  // them whatever the account's role is.
  if (actor.isDemo) return false;
  if (actor.role === "ADMIN") return true;

  switch (action) {
    case "deal:delete":
    case "deal:reassign":
    case "email:assign":
    case "contact:archive":
    case "company:archive":
    case "pipeline:manage":
    case "team:manage":
    case "workspace:manage":
    case "demo:control":
      return false;
    case "deal:create":
    case "contact:create":
    case "company:create":
    case "activity:create":
    case "email:handle":
    case "profile:update":
    case "task:create":
    case "task:done":
      return true;
    case "deal:update":
    case "contact:update":
    case "company:update":
      return resource?.ownerId === undefined || resource.ownerId === actor.id;
  }
}

/** The sentence a rep sees on a control they cannot use. */
export function deniedReason(actor: Actor, action: Action): string | null {
  // The demo is not pre-disabled anywhere: a visitor opens every dialog and
  // reads it, and the mutation itself refuses with DEMO_READ_ONLY on submit.
  if (actor.isDemo) return null;
  if (can(actor, action)) return null;
  switch (action) {
    case "company:archive":
    case "contact:archive":
    case "deal:delete":
      return "Only an admin can archive or delete records.";
    case "deal:reassign":
    case "email:assign":
      return "Only an admin can change the owner.";
    case "pipeline:manage":
      return "Only an admin can edit the pipeline.";
    case "workspace:manage":
      return "Only an admin can change the workspace.";
    case "team:manage":
      return "Only an admin can manage the team.";
    case "demo:control":
      return "Only an admin can control the demo run.";
    default:
      return "You can only edit records you own.";
  }
}
