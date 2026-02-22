import React, { useState } from "react";
import type { ApplicationWithProgram, ApplicationStatus } from "../../../../types/application";
import { STATUS_CONFIG } from "../../../../types/application";
import { APPLICATION_TAB_GROUPS } from "./ApplicationConstants";
import { ApplicationActionsProvider, useApplicationActionsContext } from "../../../../contexts/ApplicationActionsContext";
import ConfirmationModal from "../../../../components/ConfirmationModal";
import ProgramDetailsModal from "../submission/ProgramDetailsModal";
import ApplicationsTabNavigation from "./ApplicationsTabNavigation";
import ApplicationsTabContent from "./ApplicationsTabContent";
import { AcademicCapIcon } from "@heroicons/react/24/outline";

interface ApplicationsDisplayProps {
  applicationsByStatus: Partial<Record<ApplicationStatus, ApplicationWithProgram[]>>;
  isLoading?: boolean;
}

// Inner component that has access to ApplicationActionsContext
const ApplicationsDisplayContent: React.FC<ApplicationsDisplayProps> = ({
  applicationsByStatus,
  isLoading = false,
}) => {
  // Tab state management
  const [activeTab, setActiveTab] = useState("active");

  // Access context for modal state and handlers
  const {
    confirmation,
    programDetailsModal,
    submitConfirmation,
    handleConfirm,
    handleCancel,
    handleDetailsModalClose,
    handleSubmitConfirm,
    handleSubmitCancel,
  } = useApplicationActionsContext();

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Loading applications...</p>
      </div>
    );
  }

  const totalApplications = Object.values(applicationsByStatus).reduce(
    (sum, apps) => sum + (apps?.length || 0),
    0
  );

  if (totalApplications === 0) {
    return (
      <div className="p-8 text-center border-2 border-dashed rounded-2xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-base-200">
        <AcademicCapIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <p className="text-gray-500 dark:text-gray-400 mb-2">
          No applications yet. Start exploring programs!
        </p>
      </div>
    );
  }

  const activeTabData = APPLICATION_TAB_GROUPS.find(tab => tab.id === activeTab) || APPLICATION_TAB_GROUPS[0];

  return (
    <div className="space-y-4">
      {/* Tabs Navigation */}
      <ApplicationsTabNavigation
        tabs={APPLICATION_TAB_GROUPS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        applicationsByStatus={applicationsByStatus}
      />

      {/* Tab Content */}
      <ApplicationsTabContent
        activeTab={activeTabData}
        applicationsByStatus={applicationsByStatus}
      />

      {/* Confirmation Modal for status changes and deletions */}
      <ConfirmationModal
        isOpen={confirmation.isOpen}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        title={
          confirmation.action === "delete"
            ? "Remove Application"
            : `Update Status to ${confirmation.newStatus ? STATUS_CONFIG[confirmation.newStatus].label : ""}`
        }
        message={
          confirmation.action === "delete"
            ? "Are you sure you want to remove this application? This action cannot be undone."
            : `Are you sure you want to change the status to "${confirmation.newStatus ? STATUS_CONFIG[confirmation.newStatus].label : ""}"?`
        }
        confirmText={confirmation.action === "delete" ? "Remove" : "Confirm"}
        confirmButtonClass={
          confirmation.action === "delete" || confirmation.newStatus === "withdrawn"
            ? "btn-error"
            : "btn-primary"
        }
      />

      {/* Program Details Modal */}
      <ProgramDetailsModal
        isOpen={programDetailsModal.isOpen}
        applicationId={programDetailsModal.applicationId}
        eligibility={programDetailsModal.eligibility}
        portfolio={programDetailsModal.portfolio}
        universityName={programDetailsModal.universityName}
        department={programDetailsModal.department}
        tuition={programDetailsModal.tuition}
        onClose={handleDetailsModalClose}
      />

      {/* Submit Confirmation Modal */}
      <ConfirmationModal
        isOpen={submitConfirmation.isOpen}
        onConfirm={handleSubmitConfirm}
        onCancel={handleSubmitCancel}
        title="Submit Application"
        message={
          submitConfirmation.hasWarnings
            ? "You don't meet all minimum requirements for this program. You may still submit, but your application may be less competitive. Are you sure you want to submit?"
            : "Are you sure you want to submit this application?"
        }
        confirmText="Submit Application"
        confirmButtonClass={submitConfirmation.hasWarnings ? "btn-warning" : "btn-primary"}
      />
    </div>
  );
};

// Wrapper component that provides the ApplicationActionsContext
const ApplicationsDisplay: React.FC<ApplicationsDisplayProps> = (props) => {
  return (
    <ApplicationActionsProvider>
      <ApplicationsDisplayContent {...props} />
    </ApplicationActionsProvider>
  );
};

export default ApplicationsDisplay;
