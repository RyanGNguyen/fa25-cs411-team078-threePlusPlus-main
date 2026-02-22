import React from "react";
import type { EligibilityData, PortfolioProgram } from "../../../../types/application";
import Modal from "../../../../components/Modal";
import EligibilityCheck from "./EligibilityCheck";
import ProgramStats from "./ProgramStats";
import ApplicationPortfolio from "./ApplicationPortfolio";
import { useQueryProgramStats } from "../../../../hooks/useQueryProgramStats";
import {
  ExclamationTriangleIcon,
  AcademicCapIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  BuildingLibraryIcon,
} from "@heroicons/react/24/outline";

interface ProgramDetailsModalProps {
  isOpen: boolean;
  applicationId: number | null;
  eligibility: EligibilityData | null;
  portfolio: PortfolioProgram[];
  universityName: string | null;
  department: string | null;
  tuition: number | null;
  onClose: () => void;
}

const ProgramDetailsModal: React.FC<ProgramDetailsModalProps> = ({
  isOpen,
  applicationId,
  eligibility,
  portfolio,
  universityName,
  department,
  tuition,
  onClose,
}) => {
  // Fetch program stats for this application
  const { data: statsData, isLoading: isLoadingStats, error: statsError } =
    useQueryProgramStats(applicationId, isOpen);

  if (!isOpen || !eligibility) return null;

  const isEligible = eligibility.eligibility === "ELIGIBLE";
  const hasWarnings = !isEligible;

  const title = (
    <h3 className="font-bold text-2xl flex items-center gap-2">
      <AcademicCapIcon className="w-7 h-7 text-primary" />
      Program Details
    </h3>
  );

  const footer = (
    <button
      onClick={onClose}
      className="btn btn-primary"
    >
      Close
    </button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={footer}
      maxWidth="3xl"
      showCloseButton={false}
    >
      <div className="divider my-2"></div>

      {/* Program Info */}
      <div className="card bg-base-200 mb-4">
        <div className="card-body">
          <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-3">
            {eligibility.program_name}
          </h4>
          <div className="text-sm text-gray-700 dark:text-gray-200 space-y-2 flex flex-col gap-1">
            {eligibility.degree_type && (
              <p>
                <ChartBarIcon className="inline w-4 h-4 mr-1 text-purple-500 dark:text-purple-300" />
                <strong>Degree Type:</strong> {eligibility.degree_type}
              </p>
            )}
            {department && (
              <p>
                <AcademicCapIcon className="inline w-4 h-4 mr-1 text-blue-500 dark:text-blue-300" />
                <strong>Department:</strong> {department}
              </p>
            )}
            {universityName && (
              <p>
                <BuildingLibraryIcon className="inline w-4 h-4 mr-1 text-indigo-500 dark:text-indigo-300" />
                <strong>University:</strong> {universityName}
              </p>
            )}
            {tuition !== null && (
              <p>
                <CurrencyDollarIcon className="inline w-4 h-4 mr-1 text-yellow-600 dark:text-yellow-400" />
                <strong>Tuition:</strong> ${tuition.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Warning Alert if not eligible */}
      {hasWarnings && (
        <div className="alert alert-warning mb-4">
          <ExclamationTriangleIcon className="w-6 h-6" />
          <div>
            <h3 className="font-bold">Requirements Not Fully Met</h3>
            <div className="text-sm">
              You don't meet all minimum requirements for this program. You may still submit, but your application may be less competitive.
            </div>
          </div>
        </div>
      )}

      {/* Eligibility Check Section */}
      <EligibilityCheck eligibility={eligibility} />

      {/* Program Statistics */}
      <ProgramStats
        statsData={statsData}
        isLoading={isLoadingStats}
        error={statsError}
      />

      {/* Application Portfolio */}
      <ApplicationPortfolio portfolio={portfolio} />
    </Modal>
  );
};

export default ProgramDetailsModal;
