import React from "react";
import type { PortfolioProgram } from "../../../../types/application";

interface ApplicationPortfolioProps {
  portfolio: PortfolioProgram[];
  maxOtherPrograms?: number;
}

const ApplicationPortfolio: React.FC<ApplicationPortfolioProps> = ({
  portfolio,
  maxOtherPrograms = 5,
}) => {
  const existingApps = portfolio.filter(p => p.category === "EXISTING_APPLICATION");
  const otherPrograms = portfolio.filter(p => p.category === "OTHER_PROGRAM").slice(0, maxOtherPrograms);

  if (existingApps.length === 0 && otherPrograms.length === 0) return null;

  return (
    <div className="card bg-base-200 mb-4">
      <div className="card-body">
        <h4 className="card-title text-base">Programs at this University</h4>
        
        {existingApps.length > 0 && (
          <div className="mb-3">
            <p className="text-sm font-semibold mb-2">Your Other Applications:</p>
            <ul className="text-sm space-y-1">
              {existingApps.map((app, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>{app.program_name}</span>
                  <span className="badge badge-sm badge-info">{app.status}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {otherPrograms.length > 0 && (
          <div>
            <p className="text-sm font-semibold mb-2">Other Available Programs:</p>
            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
              {otherPrograms.map((prog, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>{prog.program_name}</span>
                  {prog.num_applicants && (
                    <span className="text-xs">
                      {prog.num_applicants} applicants
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationPortfolio;
