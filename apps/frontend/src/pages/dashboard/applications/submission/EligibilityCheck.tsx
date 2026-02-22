import React from "react";
import type { EligibilityData } from "../../../../types/application";
import RequirementRow from "./RequirementRow";

interface EligibilityCheckProps {
  eligibility: EligibilityData;
}

const EligibilityCheck: React.FC<EligibilityCheckProps> = ({ eligibility }) => {
  return (
    <div className="card bg-base-200 mb-4">
      <div className="card-body">
        <h4 className="card-title text-base">Your Qualifications</h4>
        
        <RequirementRow 
          label="GPA"
          userValue={eligibility.user_gpa}
          required={eligibility.required_gpa}
          status={eligibility.gpa_status}
        />
        <RequirementRow 
          label="SAT"
          userValue={eligibility.user_sat}
          required={eligibility.required_sat}
          status={eligibility.sat_status}
        />
        <RequirementRow 
          label="ACT"
          userValue={eligibility.user_act}
          required={eligibility.required_act}
          status={eligibility.act_status}
        />
      </div>
    </div>
  );
};

export default EligibilityCheck;
