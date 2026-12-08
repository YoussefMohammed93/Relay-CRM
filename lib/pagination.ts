/** One paging contract for every list in the app. */

export const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

export type PageRequest = { page: number; pageSize: number };

export type Paged<T> = {
  items: T[];
  /** Rows matching the current filters, across every page. */
  total: number;
  /** The page actually shown: clamped to the last page when the URL asks for one too far. */
  page: number;
  pageSize: number;
  pageCount: number;
  /** 1-based index of the first and last row on this page, for the "showing" line. */
  firstRow: number;
  lastRow: number;
};

/** Reads ?page and ?perPage, ignoring anything that is not a number we offer. */
export function readPageRequest(params: { page?: string; perPage?: string }): PageRequest {
  const size = Number(params.perPage);
  const pageSize = (PAGE_SIZE_OPTIONS as readonly number[]).includes(size) ? size : DEFAULT_PAGE_SIZE;

  const requested = Number(params.page);
  const page = Number.isFinite(requested) && requested >= 1 ? Math.floor(requested) : 1;

  return { page, pageSize };
}

/** Clamps a requested page into range and describes the slice being shown. */
export function paged<T>(items: T[], total: number, request: PageRequest): Paged<T> {
  const pageSize = request.pageSize;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, request.page), pageCount);

  return {
    items,
    total,
    page,
    pageSize,
    pageCount,
    firstRow: total === 0 ? 0 : (page - 1) * pageSize + 1,
    lastRow: Math.min(page * pageSize, total),
  };
}
