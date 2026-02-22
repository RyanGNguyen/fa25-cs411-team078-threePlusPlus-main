// ./src/hooks/usePagination.ts
import { useMemo, useCallback } from "react";
import type { ProgramFilters } from "../types/program";

export function getVisiblePages(current: number, total: number, maxVisible = 5): (number | string)[] {
  const pages: (number | string)[] = [];
  if (total <= maxVisible + 2) {
    for (let i = 1; i <= total; i++) pages.push(i);
    return pages;
  }

  pages.push(1);
  const start = Math.max(current - 2, 2);
  const end = Math.min(current + 2, total - 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);

  return pages;
}

interface UsePaginationProps {
  filters: ProgramFilters;
  setFilters: (upd: Partial<ProgramFilters>) => void;
  metadata: { total_pages: number };
}

export function usePagination({ filters, setFilters, metadata }: UsePaginationProps) {
  const curPage = filters.page;
  const totalPages = metadata.total_pages;

  const visiblePages = useMemo(() => getVisiblePages(curPage, totalPages), [curPage, totalPages]);

  const goToPage = useCallback((p: number) => {
    if (p < 1 || p > totalPages) return;
    setFilters({ page: p });
  }, [setFilters, totalPages]);

  const nextPage = useCallback(() => goToPage(curPage + 1), [goToPage, curPage]);
  const prevPage = useCallback(() => goToPage(curPage - 1), [goToPage, curPage]);
  const firstPage = useCallback(() => goToPage(1), [goToPage]);
  const lastPage = useCallback(() => goToPage(totalPages), [goToPage, totalPages]);

  return { curPage, totalPages, visiblePages, goToPage, nextPage, prevPage, firstPage, lastPage };
}
