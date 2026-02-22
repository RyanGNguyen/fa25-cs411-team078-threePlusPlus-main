import React, { createContext, useContext, useState } from "react";
import type { ApplicationWithProgram, ApplicationStatus, EligibilityData, PortfolioProgram } from "../types/application";
import { useUpdateApplicationStatus } from "../hooks/applications/useUpdateApplicationStatus";
import { useDeleteApplication } from "../hooks/applications/useDeleteApplication";
import { reviewApplicationSubmission } from "../api/applications";

interface ConfirmationState {
  isOpen: boolean;
  applicationId: number | null;
  currentStatus: ApplicationStatus | null;
  newStatus: ApplicationStatus | null;
  action: "update" | "delete" | null;
}

interface ProgramDetailsModalState {
  isOpen: boolean;
  applicationId: number | null;
  eligibility: EligibilityData | null;
  portfolio: PortfolioProgram[];
  universityName: string | null;
  department: string | null;
  tuition: number | null;
}

interface SubmitConfirmationState {
  isOpen: boolean;
  applicationId: number | null;
  currentStatus: ApplicationStatus | null;
  hasWarnings: boolean;
}

interface ApplicationActionsContextValue {
  // Action handlers
  handleStatusChange: (app: ApplicationWithProgram, newStatus: ApplicationStatus) => void;
  handleDelete: (app: ApplicationWithProgram) => void;
  handleSubmitStart: (app: ApplicationWithProgram) => Promise<void>;
  handleViewProgramDetails: (app: ApplicationWithProgram) => Promise<void>;

  // Modal handlers
  handleConfirm: () => void;
  handleCancel: () => void;
  handleDetailsModalClose: () => void;
  handleSubmitConfirm: () => void;
  handleSubmitCancel: () => void;

  // Modal states
  confirmation: ConfirmationState;
  programDetailsModal: ProgramDetailsModalState;
  submitConfirmation: SubmitConfirmationState;

  // Loading states
  isUpdating: boolean;
  isDeleting: boolean;
}

const ApplicationActionsContext = createContext<ApplicationActionsContextValue | undefined>(undefined);

export const useApplicationActionsContext = () => {
  const context = useContext(ApplicationActionsContext);
  if (!context) {
    throw new Error("useApplicationActionsContext must be used within ApplicationActionsProvider");
  }
  return context;
};

interface ApplicationActionsProviderProps {
  children: React.ReactNode;
}

export const ApplicationActionsProvider: React.FC<ApplicationActionsProviderProps> = ({ children }) => {
  // Mutation hooks
  const { updateStatus, isPending: isUpdating } = useUpdateApplicationStatus();
  const { removeApplication, isPending: isDeleting } = useDeleteApplication();

  // Confirmation modal state
  const [confirmation, setConfirmation] = useState<ConfirmationState>({
    isOpen: false,
    applicationId: null,
    currentStatus: null,
    newStatus: null,
    action: null,
  });

  // Program details modal state
  const [programDetailsModal, setProgramDetailsModal] = useState<ProgramDetailsModalState>({
    isOpen: false,
    applicationId: null,
    eligibility: null,
    portfolio: [],
    universityName: null,
    department: null,
    tuition: null,
  });

  // Submit confirmation modal state
  const [submitConfirmation, setSubmitConfirmation] = useState<SubmitConfirmationState>({
    isOpen: false,
    applicationId: null,
    currentStatus: null,
    hasWarnings: false,
  });

  // Handler: Status change with conditional confirmation
  const handleStatusChange = (app: ApplicationWithProgram, newStatus: ApplicationStatus) => {
    const requiresConfirmation = ["committed", "withdrawn", "rejected"].includes(newStatus);

    if (requiresConfirmation) {
      setConfirmation({
        isOpen: true,
        applicationId: app.application_id,
        currentStatus: app.status,
        newStatus,
        action: "update",
      });
    } else {
      updateStatus(app.application_id, app.status, newStatus);
    }
  };

  // Handler: Delete with confirmation
  const handleDelete = (app: ApplicationWithProgram) => {
    setConfirmation({
      isOpen: true,
      applicationId: app.application_id,
      currentStatus: app.status,
      newStatus: null,
      action: "delete",
    });
  };

  // Handler: Confirmation modal confirm
  const handleConfirm = () => {
    if (confirmation.action === "update" && confirmation.newStatus) {
      updateStatus(
        confirmation.applicationId!,
        confirmation.currentStatus!,
        confirmation.newStatus
      );
    } else if (confirmation.action === "delete") {
      removeApplication(confirmation.applicationId!, confirmation.currentStatus!);
    }

    setConfirmation({
      isOpen: false,
      applicationId: null,
      currentStatus: null,
      newStatus: null,
      action: null,
    });
  };

  // Handler: Confirmation modal cancel
  const handleCancel = () => {
    setConfirmation({
      isOpen: false,
      applicationId: null,
      currentStatus: null,
      newStatus: null,
      action: null,
    });
  };

  // Handler: View program details (separate from submission)
  const handleViewProgramDetails = async (app: ApplicationWithProgram) => {
    try {
      // Fetch eligibility check and portfolio data
      const response = await reviewApplicationSubmission(app.application_id);

      // Open program details modal to show user their eligibility status and portfolio
      setProgramDetailsModal({
        isOpen: true,
        applicationId: app.application_id,
        eligibility: response.eligibility,
        portfolio: response.portfolio,
        universityName: app.university_name,
        department: app.department,
        tuition: app.tuition,
      });
    } catch (error) {
      console.error("Failed to fetch program details:", error);
    }
  };

  // Handler: Initiate submission flow - Opens confirmation modal directly
  const handleSubmitStart = async (app: ApplicationWithProgram) => {
    try {
      // Fetch eligibility check to determine if there are warnings
      const response = await reviewApplicationSubmission(app.application_id);
      const isEligible = response.eligibility.eligibility === "ELIGIBLE";

      // Open submit confirmation modal
      setSubmitConfirmation({
        isOpen: true,
        applicationId: app.application_id,
        currentStatus: app.status,
        hasWarnings: !isEligible,
      });
    } catch (error) {
      console.error("Failed to check eligibility:", error);
    }
  };

  // Handler: Close program details modal
  const handleDetailsModalClose = () => {
    setProgramDetailsModal({
      isOpen: false,
      applicationId: null,
      eligibility: null,
      portfolio: [],
      universityName: null,
      department: null,
      tuition: null,
    });
  };

  // Handler: Finalize submission - User confirmed submission after reviewing data
  // This is where the actual status change happens (interested → pending)
  const handleSubmitConfirm = () => {
    if (submitConfirmation.applicationId && submitConfirmation.currentStatus) {
      // Update application status to "pending" (this is the actual submission)
      updateStatus(submitConfirmation.applicationId, submitConfirmation.currentStatus, "pending");
    }

    // Close modal after submission
    setSubmitConfirmation({
      isOpen: false,
      applicationId: null,
      currentStatus: null,
      hasWarnings: false,
    });
  };

  // Handler: Cancel submission confirmation
  const handleSubmitCancel = () => {
    setSubmitConfirmation({
      isOpen: false,
      applicationId: null,
      currentStatus: null,
      hasWarnings: false,
    });
  };

  const value: ApplicationActionsContextValue = {
    handleStatusChange,
    handleDelete,
    handleSubmitStart,
    handleViewProgramDetails,
    handleConfirm,
    handleCancel,
    handleDetailsModalClose,
    handleSubmitConfirm,
    handleSubmitCancel,
    confirmation,
    programDetailsModal,
    submitConfirmation,
    isUpdating,
    isDeleting,
  };

  return (
    <ApplicationActionsContext.Provider value={value}>
      {children}
    </ApplicationActionsContext.Provider>
  );
};
