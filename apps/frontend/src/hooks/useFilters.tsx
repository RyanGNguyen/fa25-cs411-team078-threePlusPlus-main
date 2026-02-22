// ./src/hooks/useFilters.ts
import { useReducer, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { ProgramFilters } from "../types/program";

type FilterAction =
  | { type: "SET_FIELD"; field: keyof ProgramFilters; value: any }
  | { type: "RESET" }
  | { type: "SET_FROM_URL"; payload: Partial<ProgramFilters> };

const initialState: ProgramFilters = {
  university_name: null,
  page: 1,
  per_page: 20,

  sort_by: "program_name",
  order: "asc",

  degree_type: "Bachelor's Degree",
  department: null,
  program_name: null,

  tuition: null,
  gpa: 3,
  sat: null,
  act: null,
  lsat: null,
  mcat: null,
  gmat: null,
  dat: null,
  recommendation_letter: null,
};

const reducer = (state: ProgramFilters, action: FilterAction): ProgramFilters => {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_FROM_URL":
      return { ...state, ...action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
};

export function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, dispatch] = useReducer(reducer, initialState);

  /** Parse URL params into typed ProgramFilters */
  const parseFromURL = useCallback((): Partial<ProgramFilters> => {
    const entries = Object.fromEntries(searchParams.entries());
    const parsed: Partial<ProgramFilters> = {};

    for (const [key, value] of Object.entries(entries)) {
      switch (key) {
        // Number queries
        case "page":
        case "per_page":
        case "tuition":
        case "gpa":
        case "sat":
        case "act":
        case "lsat":
        case "mcat":
        case "gmat":
        case "dat":
        case "recommendation_letter":
          const num = Number(value);
          (parsed as any)[key] = isNaN(num) ? null : num;
          break;
        case "order":
          parsed.order = value === "desc" ? "desc" : "asc";
          break;
        // String queries
        case "degree_type":
        case "department":
        case "program_name":
        case "university_name":
        case "sort_by":
          (parsed as any)[key] = value.trim() === "" ? null : value.trim();
          break;
        default:
          break;
      }
    }

    return parsed;
  }, [searchParams]);

  // Sync filters from URL on mount and whenever searchParams changes
  useEffect(() => {
    const parsedFilters = parseFromURL();
    dispatch({ type: "SET_FROM_URL", payload: parsedFilters });
  }, [parseFromURL]);

  /** Apply current filters to the URL */
  const applyToURL = useCallback(() => {
    const params: Record<string, string> = {};
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== null && val !== "" && val !== undefined) {
        params[key] = String(val);
      }
    });
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  return { filters, dispatch, applyToURL };
}
