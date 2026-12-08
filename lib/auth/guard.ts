import { requireUser } from "@/lib/auth/session";
import { can, DEMO_READ_ONLY, type Action } from "@/lib/auth/can";

/** Thrown by a server action when the permission matrix says no. */
export class PermissionError extends Error {
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "PermissionError";
  }
}

/** Thrown instead of PermissionError when the session is the read-only demo. */
export class DemoReadOnlyError extends PermissionError {
  constructor() {
    super(DEMO_READ_ONLY);
    this.name = "DemoReadOnlyError";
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
  // The demo account reads everything and writes nothing, on the server, so a
  // direct call to an action fails exactly like a click on a disabled button.
  if (user.isDemo) throw new DemoReadOnlyError();
  if (!can({ id: user.id, role: user.role, isDemo: user.isDemo }, action, resource)) {
    throw new PermissionError();
  }
  return user;
}
