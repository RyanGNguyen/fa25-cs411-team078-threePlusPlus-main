import React from "react";
import type { ApplicationWithProgram, ApplicationStatus } from "../../../../types/application";
import { STATUS_CONFIG, getValidTransitions, isTerminalStatus } from "../../../../types/application";
import { useApplicationActionsContext } from "../../../../contexts/ApplicationActionsContext";
import {
  TrashIcon,
  BuildingLibraryIcon,
  PaperAirplaneIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";

interface ApplicationCardProps {
  application: ApplicationWithProgram;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({ application }) => {
  const {
    handleStatusChange,
    handleDelete,
    handleSubmitStart,
    handleViewProgramDetails,
    isUpdating,
    isDeleting,
  } = useApplicationActionsContext();
  const validTransitions = getValidTransitions(application.status);
  const canDelete = application.status === "interested";
  const canSubmit = application.status === "interested";

  return (
    <div className="p-4 border rounded-2xl shadow-md transition-transform transform bg-gradient-to-r from-gray-50 to-white dark:from-base-200 dark:to-base-300 hover:scale-[1.02] hover:shadow-xl border-gray-300 dark:border-gray-600">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h4 className="text-base font-bold text-gray-800 dark:text-gray-100">
            {application.program_name}
          </h4>
          <div className="flex items-center gap-2 mt-1">
            <BuildingLibraryIcon className="w-4 h-4 text-indigo-500 dark:text-indigo-300" />
            <span className="text-sm text-gray-600 dark:text-gray-300">
              {application.university_name}
            </span>
          </div>
          <span className="text-xs px-2 py-1 mt-2 inline-block rounded-full border border-purple-400 dark:border-purple-500 bg-purple-100 dark:bg-purple-700 text-purple-800 dark:text-purple-200">
            {application.degree_type}
          </span>
        </div>

        {canDelete && (
          <button
            onClick={() => handleDelete(application)}
            className="btn btn-ghost btn-sm btn-circle text-error hover:bg-error hover:text-white"
            disabled={isDeleting}
            title="Remove application"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Action Buttons Row */}
      <div className="mt-3 flex justify-between items-center">
        {/* View Program Details Button - Left aligned */}
        <button
          onClick={() => handleViewProgramDetails(application)}
          className="btn btn-ghost btn-xs gap-2"
          disabled={isUpdating}
        >
          <InformationCircleIcon className="w-4 h-4" />
          View Program Details
        </button>

        {/* Right side container for submit/status and terminal status */}
        <div className="flex items-center gap-3">
          {/* Submit Application Button (for interested status) */}
          {canSubmit && (
            <button
              onClick={() => handleSubmitStart(application)}
              className="btn btn-primary btn-xs gap-2"
              disabled={isUpdating}
            >
              <PaperAirplaneIcon className="w-4 h-4" />
              Submit Application
            </button>
          )}

          {/* Status Transition Dropdown (for non-interested statuses) */}
          {!canSubmit && validTransitions.length > 0 && (
            <div>
              <select
                className="select select-bordered select-xs"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleStatusChange(application, e.target.value as ApplicationStatus);
                    e.target.value = ""; // Reset select
                  }
                }}
                disabled={isUpdating}
              >
                <option value="" disabled>
                  Select new status...
                </option>
                {validTransitions.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_CONFIG[status].icon} {STATUS_CONFIG[status].label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Terminal Status Message */}
          {isTerminalStatus(application.status) && (
            <div className="text-xs text-gray-500 dark:text-gray-400 italic">
              This application has reached a final status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationCard;
