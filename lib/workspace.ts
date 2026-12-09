import { cache } from "react";

import { getWorkspace } from "@/lib/queries/settings";

/**
 * The workspace row is read once per request and shared by every page that
 * prints an amount, so the currency set in Settings > Workspace reaches the
 * dashboard, the board, every table and the inbox in the same render.
 */
export const getCurrency = cache(async (): Promise<string> => {
  const workspace = await getWorkspace();
  return workspace.currency;
});
