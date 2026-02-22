import React from "react";
import type { Program } from "../../types/program";
import ProgramCard from "./ProgramCard";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

interface DisplayProps {
  programs: Program[];
  isFetching?: boolean;
}

const ResultsDisplay: React.FC<DisplayProps> = ({ programs, isFetching = false }) => {
  if (isFetching) {
  return (
    <div className="p-4 border rounded-xl text-center text-gray-500 dark:text-gray-400 flex items-center justify-center gap-2 animate-pulse bg-base-100 dark:bg-base-200">
      <ArrowPathIcon className="w-5 h-5 text-blue-500 animate-spin" />
      <span>Fetching programs...</span>
    </div>
  );
}

  if (!programs.length) {
    return (
      <div className="p-4 border rounded-xl text-center text-gray-500 dark:text-gray-400
                      bg-base-100 dark:bg-base-200 border-gray-300 dark:border-base-300 shadow-sm">
        No programs found. Try adjusting your search or filters.
      </div>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-gray-300 dark:divide-gray-600">
      {programs.map((program, index) => (
        <div
          key={program.program_id}
          className={`transition-colors ${
            index % 2 === 0
              ? "bg-gradient-to-r from-gray-50 to-white dark:from-base-200 dark:to-base-300"
              : "bg-gray-50 dark:bg-base-300"
          }`}
        >
          <ProgramCard program={program} />
        </div>
      ))}
    </div>
  );
};

export default ResultsDisplay;
