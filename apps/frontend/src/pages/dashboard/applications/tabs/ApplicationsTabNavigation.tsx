import React from "react";
import type { ApplicationStatus, ApplicationWithProgram } from "../../../../types/application";
import type { ApplicationTabGroup } from "./ApplicationConstants";

interface ApplicationsTabNavigationProps {
  tabs: readonly ApplicationTabGroup[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  applicationsByStatus: Partial<Record<ApplicationStatus, ApplicationWithProgram[]>>;
}

const ApplicationsTabNavigation: React.FC<ApplicationsTabNavigationProps> = ({
  tabs,
  activeTab,
  onTabChange,
  applicationsByStatus,
}) => {
  // Count applications for each tab
  const getTabCount = (statuses: readonly ApplicationStatus[]) => {
    return statuses.reduce((sum, status) => {
      return sum + (applicationsByStatus[status]?.length || 0);
    }, 0);
  };

  return (
    <div role="tablist" className="tabs tabs-boxed bg-base-200 dark:bg-base-300 p-1">
      {tabs.map((tab) => {
        const count = getTabCount(tab.statuses);
        return (
          <button
            key={tab.id}
            role="tab"
            className={`tab gap-2 ${activeTab === tab.id ? "tab-active" : ""}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.label}
            <span className="badge badge-sm">{count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ApplicationsTabNavigation;
