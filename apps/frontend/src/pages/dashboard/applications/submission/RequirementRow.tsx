import React from "react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";

interface RequirementRowProps {
  label: string;
  userValue: number | null;
  required: number | null;
  status: "MEETS" | "BELOW";
}

const RequirementRow: React.FC<RequirementRowProps> = ({ 
  label, 
  userValue, 
  required, 
  status 
}) => {
  const meetsRequirement = status === "MEETS";
  
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2">
        {meetsRequirement ? (
          <CheckCircleIcon className="w-5 h-5 text-success" />
        ) : (
          <XCircleIcon className="w-5 h-5 text-error" />
        )}
        <span className="font-medium">{label}:</span>
      </div>
      <div className="text-right">
        <span className={meetsRequirement ? "text-success" : "text-error"}>
          {userValue !== null ? userValue : "N/A"}
        </span>
        <span className="text-gray-500 dark:text-gray-400 mx-2">/</span>
        <span className="text-gray-600 dark:text-gray-300">
          {required !== null ? `Required: ${required}` : "No requirement"}
        </span>
      </div>
    </div>
  );
};

export default RequirementRow;
