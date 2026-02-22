import React from "react";
import type { ApplicationWithProgram, ApplicationStatus } from "../../../../types/application";
import type { ApplicationTabGroup } from "./ApplicationConstants";
import ApplicationStatusSection from "./ApplicationStatusSection";

interface ApplicationsTabContentProps {
  activeTab: ApplicationTabGroup;
  applicationsByStatus: Partial<Record<ApplicationStatus, ApplicationWithProgram[]>>;
}

const ApplicationsTabContent: React.FC<ApplicationsTabContentProps> = ({
  activeTab,
  applicationsByStatus,
}) => {
  // Get applications for the active tab
  const activeApplications = activeTab.statuses.flatMap(
    status => applicationsByStatus[status] || []
  );

  return (
    <div className="border rounded-2xl bg-white dark:bg-base-200 border-gray-300 dark:border-gray-600 shadow-sm">
      {activeApplications.length === 0 ? (
        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
          <p>No applications in this category yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {activeTab.statuses.map((status) => (
            <ApplicationStatusSection
              key={status}
              status={status}
              applications={applicationsByStatus[status] || []}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicationsTabContent;
