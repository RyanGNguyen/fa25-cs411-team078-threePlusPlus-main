import React from "react";
import type { ApplicationWithProgram, ApplicationStatus } from "../../../../types/application";
import { STATUS_CONFIG } from "../../../../types/application";
import ApplicationCard from "./ApplicationCard";

interface ApplicationStatusSectionProps {
  status: ApplicationStatus;
  applications: ApplicationWithProgram[];
}

const ApplicationStatusSection: React.FC<ApplicationStatusSectionProps> = ({
  status,
  applications,
}) => {
  if (applications.length === 0) return null;

  const config = STATUS_CONFIG[status];

  return (
    <div className="p-4">
      {/* Status Header */}
      <div className="flex items-center gap-3 mb-4">
        <span className={`badge ${config.badgeClass} gap-2`}>
          <span>{config.icon}</span>
          {config.label}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {applications.length} {applications.length === 1 ? "program" : "programs"}
        </span>
      </div>

      {/* Applications List */}
      <div className="space-y-3">
        {applications.map((app) => (
          <ApplicationCard
            key={app.application_id}
            application={app}
          />
        ))}
      </div>
    </div>
  );
};

export default ApplicationStatusSection;
