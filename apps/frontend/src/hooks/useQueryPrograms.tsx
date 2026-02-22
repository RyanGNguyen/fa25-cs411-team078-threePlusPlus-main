import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import { fetchPrograms } from "../api/programs";
import type { ProgramFilters, ProgramQueryInfo } from "../types/program";
import { useFilters } from "./useFilters";

interface UseQueryProgramsOptions {
  queryOptions?: Omit<UseQueryOptions<ProgramQueryInfo, Error>, "queryKey" | "queryFn">;
}

export function useQueryPrograms({ queryOptions }: UseQueryProgramsOptions = {}) {
  const { filters, dispatch, applyToURL } = useFilters();
  const queryClient = useQueryClient();

  // Use filters directly
  const mergedFilters: ProgramFilters = useMemo(
    () => filters,
    [filters]
  );
  // Generate query key for current or arbitrary page
  const getQueryKeyForPage = (page: number) =>
    ["programs", { ...mergedFilters, page }] as const;

  // Current page query key
  const queryKey = useMemo(() => getQueryKeyForPage(mergedFilters.page), [
    mergedFilters,
  ]);

  const { data, isFetching, isPlaceholderData } = useQuery<ProgramQueryInfo, Error>({
    queryKey,
    queryFn: () => fetchPrograms(mergedFilters),
    placeholderData: (previousData) => previousData, // keeps previous data while fetching new
    ...queryOptions,
  });

  // Prefetch adjacent pages
  useEffect(() => {
    if (!data) return;

    const currentPage = data.metadata.page;
    const totalPages = data.metadata.total_pages;

    const prefetchPage = (page: number) =>
      queryClient.prefetchQuery({
        queryKey: getQueryKeyForPage(page),
        queryFn: () =>
          fetchPrograms({
            ...mergedFilters,
            page,
          })
      });

    if (currentPage < totalPages) prefetchPage(currentPage + 1);
    if (currentPage > 1) prefetchPage(currentPage - 1);
  }, [data, mergedFilters, queryClient]);

  // Helper to update filters
  const setFilters = (upd: Partial<ProgramFilters>) => {
    Object.entries(upd).forEach(([k, v]) =>
      dispatch({ type: "SET_FIELD", field: k as keyof ProgramFilters, value: v })
    );
  };

  // Submit search (reset page to 1)
  const submitSearch = () => {
    setFilters({ page: 1 });
  };

  // Sync filters to URL
  const applyFiltersToURL = () => applyToURL();

  return {
    programs: data?.programs ?? [],
    metadata: data?.metadata ?? {
      page: mergedFilters.page,
      per_page: mergedFilters.per_page,
      total_pages: 0,
      total_records: 0,
    },
    filters,
    setFilters,
    isFetching,
    isPlaceholderData,
    submitSearch,
    applyFiltersToURL,
  };
}
