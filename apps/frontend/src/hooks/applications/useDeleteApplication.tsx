import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { deleteApplication } from "../../api/applications";
import type { ApplicationWithProgram, ApplicationStatus } from "../../types/application";

export function useDeleteApplication() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: number; status: ApplicationStatus }) => {
      if (status !== "interested") {
        throw new Error(
          `Cannot delete application with status "${status}". Only "interested" applications can be deleted.`
        );
      }
      
      return deleteApplication(applicationId);
    },
    onMutate: async ({ applicationId }) => {
      await queryClient.cancelQueries({ queryKey: ["applications", userId] });

      const previousApplications = queryClient.getQueryData<ApplicationWithProgram[]>([
        "applications",
        userId,
      ]);

      // Optimistically remove
      queryClient.setQueryData<ApplicationWithProgram[]>(
        ["applications", userId],
        (old) => old?.filter((app) => app.application_id !== applicationId) || []
      );

      return { previousApplications };
    },
    onError: (err, _variables, context) => {
      if (context?.previousApplications) {
        queryClient.setQueryData(["applications", userId], context.previousApplications);
      }
      console.error("Failed to delete application:", err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", userId] });
    },
  });

  // Convenience wrapper function
  const removeApplication = (applicationId: number, status: ApplicationStatus) => {
    mutation.mutate({ applicationId, status });
  };

  return {
    removeApplication,
    ...mutation,
  };
}
