import { useQuery } from "@tanstack/react-query";
import { fetchProgramStats } from "../api/applications";
import type { ProgramStatsResponse } from "../types/application";

/**
 * React Query hook to fetch program statistics for a given application
 * @param applicationId - The ID of the application
 * @param enabled - Whether the query should be enabled (default: true)
 */
export function useQueryProgramStats(applicationId: number | null, enabled: boolean = true) {
  return useQuery<ProgramStatsResponse, Error>({
    queryKey: ["programStats", applicationId],
    queryFn: () => {
      if (!applicationId) {
        throw new Error("Application ID is required");
      }
      return fetchProgramStats(applicationId);
    },
    enabled: enabled && applicationId !== null,
    staleTime: 5 * 60 * 1000, // 5 minutes - stats don't change frequently
    gcTime: 10 * 60 * 1000, // 10 minutes cache time
  });
}
