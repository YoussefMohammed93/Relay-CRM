import { PermissionError } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { DEMO_EMAIL } from "@/lib/seed";

/**
 * Resetting the demo empties every company, contact, deal, task, activity and
 * email in the database and lays the seeded set down again. That is only ever
 * acceptable where the database is the demo, so the action asks this first and
 * refuses rather than guess.
 *
 * The demo account is the proof of identity: a workspace seeded without it is
 * someone's real data. DEMO_WORKSPACE=false is the explicit off switch for a
 * deployment that keeps the demo account but must never be reset from the UI.
 */
export async function assertDemoWorkspace(): Promise<void> {
  if (process.env.DEMO_WORKSPACE?.trim().toLowerCase() === "false") {
    throw new PermissionError(
      "Resetting the demo data is turned off on this deployment (DEMO_WORKSPACE=false).",
    );
  }
  const demo = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    select: { isDemo: true },
  });
  if (!demo?.isDemo) {
    throw new PermissionError(
      "This database is not the demo workspace, so its data cannot be reset from here.",
    );
  }
}
