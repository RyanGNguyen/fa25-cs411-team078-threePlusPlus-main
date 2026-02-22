export type ApplicationStatus = 
  | "interested" 
  | "pending" 
  | "deferred" 
  | "waitlisted" 
  | "admitted" 
  | "rejected" 
  | "committed" 
  | "withdrawn";

export interface Application {
  application_id: number;
  user_id: string;
  program_id: number;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ApplicationWithProgram extends Application {
  program_name: string;
  department: string;
  degree_type: string;
  tuition: number;
  university_name: string;
  // Include all Program fields from the JOIN
  GPA?: number;
  SAT?: number;
  ACT?: number;
  LSAT?: number;
  MCAT?: number;
  GMAT?: number;
  DAT?: number;
  recommendation_letter?: number;
}

// Status transition rules - defines valid next statuses
export const STATUS_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  interested: ["pending"],
  pending: ["admitted", "deferred", "waitlisted", "rejected", "withdrawn"],
  deferred: ["admitted", "withdrawn"],
  waitlisted: ["admitted", "withdrawn"],
  admitted: ["committed", "withdrawn"],
  rejected: [],
  committed: [],
  withdrawn: []
};

// Status metadata for UI
export const STATUS_CONFIG: Record<ApplicationStatus, {
  label: string;
  badgeClass: string;
  icon: string;
  description: string;
}> = {
  interested: {
    label: "Interested",
    badgeClass: "badge-warning",
    icon: "⭐",
    description: "Programs you're considering"
  },
  pending: {
    label: "Pending",
    badgeClass: "badge-info",
    icon: "🔵",
    description: "Application submitted, awaiting decision"
  },
  deferred: {
    label: "Deferred",
    badgeClass: "badge-accent",
    icon: "🟠",
    description: "Early application rolled to regular decision pool"
  },
  waitlisted: {
    label: "Waitlisted",
    badgeClass: "badge-secondary",
    icon: "🟣",
    description: "May receive offer later if spots open"
  },
  admitted: {
    label: "Admitted",
    badgeClass: "badge-success",
    icon: "🟢",
    description: "Accepted by the school"
  },
  rejected: {
    label: "Rejected",
    badgeClass: "badge-error",
    icon: "🔴",
    description: "Application denied"
  },
  committed: {
    label: "Committed",
    badgeClass: "badge-primary",
    icon: "⭐",
    description: "You've chosen to attend this school"
  },
  withdrawn: {
    label: "Withdrawn",
    badgeClass: "badge-ghost",
    icon: "⚫",
    description: "Application or admission declined"
  }
};

// Helper to get valid transitions for a status
export function getValidTransitions(currentStatus: ApplicationStatus): ApplicationStatus[] {
  return STATUS_TRANSITIONS[currentStatus] || [];
}

// Helper to check if a transition is valid
export function isValidTransition(
  currentStatus: ApplicationStatus, 
  newStatus: ApplicationStatus
): boolean {
  return STATUS_TRANSITIONS[currentStatus]?.includes(newStatus) || false;
}

// Helper to check if a status is terminal (no further transitions)
export function isTerminalStatus(status: ApplicationStatus): boolean {
  return STATUS_TRANSITIONS[status].length === 0;
}

// Eligibility and Portfolio types for submission response
export interface EligibilityData {
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  program_name: string | null;
  degree_type: string | null;
  user_gpa: number | null;
  user_sat: number | null;
  user_act: number | null;
  required_gpa: number | null;
  required_sat: number | null;
  required_act: number | null;
  avg_admitted_gpa: number | null;
  avg_admitted_sat: number | null;
  avg_admitted_act: number | null;
  total_admitted: number | null;
  gpa_status: "MEETS" | "BELOW";
  sat_status: "MEETS" | "BELOW";
  act_status: "MEETS" | "BELOW";
  eligibility: "ELIGIBLE" | "REQUIREMENTS_NOT_MET";
}

export interface PortfolioProgram {
  category: "EXISTING_APPLICATION" | "OTHER_PROGRAM";
  university_name: string | null;
  program_name: string | null;
  degree_type: string | null;
  status: string | null;
  updated_at: string | null;
  num_applicants: number | null;
}

export interface ApplicationReviewResponse {
  eligibility: EligibilityData;
  portfolio: PortfolioProgram[];
}

// Program Statistics types
export interface NumericMetric {
  program_id: number;
  metric_name: string;
  avg_val: number | null;
  stddev_val: number | null;
  min_val: number | null;
  q1_val: number | null;
  median_val: number | null;
  q3_val: number | null;
  max_val: number | null;
}

export interface ProgramStats {
  program_id: number;
  program_name: string | null;
  num_considering: number;
  num_applied: number;
  num_admitted: number;
  num_committed: number;
  acceptance_rate: number | null;
  yield_rate: number | null;
}

export interface ProgramStatsResponse {
  stats: ProgramStats;
  metrics: NumericMetric[];
}
