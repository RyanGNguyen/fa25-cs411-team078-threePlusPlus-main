import React, { useState } from "react";
import type { Program } from "../../types/program";
import { useQueryApplications } from "../../hooks/useQueryApplications";
import { useAddApplication } from "../../hooks/applications/useAddApplication";
import { useDeleteApplication } from "../../hooks/applications/useDeleteApplication";
import { STATUS_CONFIG } from "../../types/application";
import {
  CurrencyDollarIcon,
  AcademicCapIcon,
  ChartBarIcon,
  PencilIcon,
  StarIcon as StarIconOutline,
  BuildingLibraryIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";

interface ProgramCardProps {
  program: Program;
}

const ProgramCard: React.FC<ProgramCardProps> = ({ program }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { getApplicationByProgramId } = useQueryApplications();
  const { addApplication } = useAddApplication();
  const { removeApplication } = useDeleteApplication();

  const toggleExpand = () => setIsExpanded((prev) => !prev);

  const application = getApplicationByProgramId(program.program_id);
  const isInterested = application?.status === "interested";

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card expansion when clicking the star/badge
    
    if (application) {
      // If application exists and is "interested", remove it
      if (application.status === "interested") {
        removeApplication(application.application_id, application.status);
      }
      // If application exists with other status, do nothing (show status badge instead)
    } else {
      // No application exists, create one with "interested" status
      addApplication(program);
    }
  };

  return (
    <div
      onClick={toggleExpand}
      className="p-4 border rounded-2xl shadow-md transition-transform transform cursor-pointer
                 bg-gradient-to-r from-gray-50 to-white dark:from-base-200 dark:to-base-300
                 hover:scale-[1.02] hover:shadow-xl border-gray-300 dark:border-gray-600 relative"
    >
      {/* Top Row */}
      <div className="flex justify-between items-start">
        <div className="flex-1 pr-8">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
            {program.program_name || "Unnamed Program"}
          </h3>
          <span className="text-xs px-3 py-1 mt-1 inline-block rounded-full font-medium border border-purple-400 dark:border-purple-500
                          bg-purple-100 dark:bg-purple-700 text-purple-800 dark:text-purple-200">
            {program.degree_type || "Unknown Degree"}
          </span>
        </div>

        {/* Favorite Button or Status Badge */}
        {application && application.status !== "interested" ? (
          // Show status badge if application exists with non-interested status
          <div
            className="tooltip tooltip-left"
            data-tip={`Application status: ${STATUS_CONFIG[application.status].label}`}
          >
            <span className={`badge ${STATUS_CONFIG[application.status].badgeClass} gap-1`}>
              <span>{STATUS_CONFIG[application.status].icon}</span>
              <span className="text-xs">{STATUS_CONFIG[application.status].label}</span>
            </span>
          </div>
        ) : (
          // Show star button for interested/no application
          <button
            onClick={handleFavoriteClick}
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title={isInterested ? "Remove from interested" : "Mark as interested"}
          >
            {isInterested ? (
              <StarIconSolid className="w-6 h-6 text-yellow-500" />
            ) : (
              <StarIconOutline className="w-6 h-6 text-gray-400 hover:text-yellow-500" />
            )}
          </button>
        )}
      </div>

      {/* Default Info */}
      <div className="mt-2 text-sm text-gray-700 dark:text-gray-200 space-y-1 flex flex-col gap-1">
        {program.department && (
          <p>
            <AcademicCapIcon className="inline w-4 h-4 mr-1 text-blue-500 dark:text-blue-300" />
            <strong>Department:</strong> {program.department}
          </p>
        )}
        {program.university_name && (
          <p>
            <BuildingLibraryIcon className="inline w-4 h-4 mr-1 text-indigo-500 dark:text-indigo-300" />
            <strong>University:</strong> {program.university_name}
          </p>
        )}
        {program.GPA != null && (
          <p>
            <PencilIcon className="inline w-4 h-4 mr-1 text-green-600 dark:text-green-400" />
            <strong>Minimum GPA:</strong>{" "}
            <span className="font-semibold">{program.GPA}</span>
          </p>
        )}
      </div>

      {/* Expanded Info */}
      {isExpanded && (
        <div className="mt-3 text-sm text-gray-700 dark:text-gray-200 space-y-1 flex flex-col gap-1">
          {program.tuition != null && (
            <p>
              <CurrencyDollarIcon className="inline w-4 h-4 mr-1 text-yellow-600 dark:text-yellow-400" />
              <strong>Tuition:</strong> ${program.tuition.toLocaleString()}
            </p>
          )}
          {program.SAT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-pink-500 dark:text-pink-400" />
              <strong>SAT:</strong> {program.SAT}
            </p>
          )}
          {program.ACT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-purple-500 dark:text-purple-400" />
              <strong>ACT:</strong> {program.ACT}
            </p>
          )}
          {program.LSAT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-orange-500 dark:text-orange-400" />
              <strong>LSAT:</strong> {program.LSAT}
            </p>
          )}
          {program.MCAT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-red-500 dark:text-red-400" />
              <strong>MCAT:</strong> {program.MCAT}
            </p>
          )}
          {program.GMAT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-teal-500 dark:text-teal-400" />
              <strong>GMAT:</strong> {program.GMAT}
            </p>
          )}
          {program.DAT != null && (
            <p>
              <ChartBarIcon className="inline w-4 h-4 mr-1 text-cyan-500 dark:text-cyan-400" />
              <strong>DAT:</strong> {program.DAT}
            </p>
          )}
          {program.recommendation_letter != null && (
            <p>
              <PencilIcon className="inline w-4 h-4 mr-1 text-gray-500 dark:text-gray-400" />
              <strong>Recommendation Letters:</strong> {program.recommendation_letter}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgramCard;
