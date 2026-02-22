// ./src/api/programs.ts
import qs from "qs";
import { API_URL } from "../config/env";
import type { ApiResponse } from "../types/common";
import type { Program, ProgramFilters, ProgramQueryInfo} from "../types/program";


export async function fetchPrograms(
  params: ProgramFilters
): Promise<ProgramQueryInfo> {
  // Serialize all params (skip null/undefined)
  const query = qs.stringify(params, {
    skipNulls: true,
    allowDots: true,
  });

  const url = `${API_URL}/programs?${query}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API Error ${response.status}`);
  }

  const data: ApiResponse<Program[]> = await response.json();

  if (!data.data || !data.metadata) {
    throw new Error("Invalid API response: missing data or metadata");
  }

  return {
    programs: data.data,
    metadata: data.metadata,
  };
}
