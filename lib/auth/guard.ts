import { requireUser } from "@/lib/auth/session";
import { can, type Action } from "@/lib/auth/can";

/** Thrown by a server action when the permission matrix says no. */
export class PermissionError extends Error {
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "PermissionError";
  }
}

/**
 * The only way a mutation checks permission. Section 6.1 of the PRD: every
 * server action starts with requireUser() and can(), never the UI alone.
 */
export async function requireCan(
  action: Action,
  resource?: { ownerId?: string | null },
) {
  const user = await requireUser();
  if (!can({ id: user.id, role: user.role }, action, resource)) {
    throw new PermissionError();
  }
  return user;
}
