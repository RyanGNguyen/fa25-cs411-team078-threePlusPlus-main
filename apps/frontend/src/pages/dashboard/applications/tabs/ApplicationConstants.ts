import type { ApplicationStatus } from "../../../../types/application";

// Tab groups for organizing applications by status in the dashboard
export const APPLICATION_TAB_GROUPS = [
  { id: "active", label: "Active", statuses: ["interested"] as ApplicationStatus[] },
  { id: "review", label: "In Review", statuses: ["pending", "deferred", "waitlisted"] as ApplicationStatus[] },
  { id: "decisions", label: "Decisions", statuses: ["admitted", "rejected"] as ApplicationStatus[] },
  { id: "final", label: "Final", statuses: ["committed", "withdrawn"] as ApplicationStatus[] },
] as const;

export type ApplicationTabGroup = typeof APPLICATION_TAB_GROUPS[number];
