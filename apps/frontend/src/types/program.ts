import type { PaginationMetadata } from "./common";

export type Program = {
  program_id: number;
  university_id: number;
  university_name?: string;

  department?: string;
  program_name?: string;
  degree_type?: string;

  tuition?: number;
  GPA?: number;

  SAT?: number;
  ACT?: number;
  LSAT?: number;
  MCAT?: number;
  GMAT?: number;
  DAT?: number;

  recommendation_letter?: number;
};

export interface ProgramFilters {
  university_name: string | null;
  page: number;
  per_page: number;

  sort_by: string | null;
  order: "asc" | "desc";

  degree_type: string | null;
  department: string | null;
  program_name: string | null;

  tuition: number | null;
  gpa: number | null;
  sat: number | null;
  act: number | null;
  lsat: number | null;
  mcat: number | null;
  gmat: number | null;
  dat: number | null;
  recommendation_letter: number | null;
}

export type ProgramQueryInfo = {
  programs: Program[];
  metadata: PaginationMetadata;
};
