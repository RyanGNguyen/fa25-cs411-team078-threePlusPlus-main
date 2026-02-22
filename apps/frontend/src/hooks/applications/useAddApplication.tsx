import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { createApplication } from "../../api/applications";
import type { ApplicationWithProgram } from "../../types/application";
import type { Program } from "../../types/program";

export function useAddApplication() {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ programId }: { programId: number }) => {
      if (!userId) throw new Error("User not authenticated");
      return createApplication(userId, programId);
    },
    onMutate: async ({ programId: _programId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["applications", userId] });

      // Snapshot previous value
      const previousApplications = queryClient.getQueryData<ApplicationWithProgram[]>([
        "applications",
        userId,
      ]);

      // Note: We can't create a full ApplicationWithProgram without program data,
      // so we'll refetch after the mutation succeeds for complete data
      
      return { previousApplications };
    },
    onError: (err, _variables, context) => {
      // Rollback on error
      if (context?.previousApplications) {
        queryClient.setQueryData(["applications", userId], context.previousApplications);
      }
      console.error("Failed to add application:", err);
    },
    onSuccess: () => {
      // Refetch to get the complete application with program data from JOIN
      queryClient.invalidateQueries({ queryKey: ["applications", userId] });
    },
  });

  // Convenience wrapper that accepts a Program object
  const addApplication = (program: Program) => {
    mutation.mutate({ programId: program.program_id });
  };

  return {
    addApplication,
    ...mutation,
  };
}
