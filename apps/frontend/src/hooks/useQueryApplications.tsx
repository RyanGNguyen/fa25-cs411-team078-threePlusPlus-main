import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { fetchApplications } from "../api/applications";
import type { ApplicationWithProgram, ApplicationStatus } from "../types/application";
import { getValidTransitions } from "../types/application";

export function useQueryApplications() {
  const { userId } = useAuth();

  // Fetch all applications for the current user
  const {
    data: applications = [],
    isLoading,
    error,
    refetch,
  } = useQuery<ApplicationWithProgram[], Error>({
    queryKey: ["applications", userId],
    queryFn: () => {
      if (!userId) throw new Error("User not authenticated");
      return fetchApplications(userId);
    },
    enabled: !!userId, // Only run query if userId exists
  });

  // Group applications by status
  const applicationsByStatus = useMemo(() => {
    const grouped: Partial<Record<ApplicationStatus, ApplicationWithProgram[]>> = {};
    
    applications.forEach((app) => {
      if (!grouped[app.status]) {
        grouped[app.status] = [];
      }
      grouped[app.status]!.push(app);
    });
    
    return grouped;
  }, [applications]);

  // Helper functions
  const getApplicationByProgramId = (programId: number) => {
    return applications.find((app) => app.program_id === programId);
  };

  const isFavorite = (programId: number) => {
    return applications.some((app) => app.program_id === programId);
  };

  const canDelete = (applicationId: number) => {
    const app = applications.find((a) => a.application_id === applicationId);
    return app?.status === "interested";
  };

  return {
    applications,
    applicationsByStatus,
    isLoading,
    error,
    refetch,
    
    // Helper functions
    getApplicationByProgramId,
    isFavorite,
    getValidTransitions,
    canDelete,
  };
}
