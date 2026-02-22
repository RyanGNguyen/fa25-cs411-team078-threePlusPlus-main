import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { updateApplicationStatus } from "../../api/applications";
import type { ApplicationWithProgram, ApplicationStatus } from "../../types/application";
import { isValidTransition } from "../../types/application";

export function useUpdateApplicationStatus() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      applicationId,
      currentStatus,
      newStatus,
    }: {
      applicationId: number;
      currentStatus: ApplicationStatus;
      newStatus: ApplicationStatus;
    }) => {
      if (!isValidTransition(currentStatus, newStatus)) {
        throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
      }
      
      return updateApplicationStatus(applicationId, newStatus);
    },
    onMutate: async ({ applicationId, newStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["applications", userId] });

      const previousApplications = queryClient.getQueryData<ApplicationWithProgram[]>([
        "applications",
        userId,
      ]);

      // Optimistically update
      queryClient.setQueryData<ApplicationWithProgram[]>(
        ["applications", userId],
        (old) =>
          old?.map((app) =>
            app.application_id === applicationId
              ? { ...app, status: newStatus, updated_at: new Date().toISOString() }
              : app
          ) || []
      );

      return { previousApplications };
    },
    onError: (err, _variables, context) => {
      if (context?.previousApplications) {
        queryClient.setQueryData(["applications", userId], context.previousApplications);
      }
      console.error("Failed to update application status:", err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", userId] });
    },
  });

  // Convenience wrapper function
  const updateStatus = (
    applicationId: number, 
    currentStatus: ApplicationStatus,
    newStatus: ApplicationStatus
  ) => {
    mutation.mutate({ applicationId, currentStatus, newStatus });
  };

  return {
    updateStatus,
    ...mutation,
  };
}
