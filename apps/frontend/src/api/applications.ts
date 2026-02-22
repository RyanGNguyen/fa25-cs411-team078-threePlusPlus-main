import { API_URL } from "../config/env";
import type { ApiResponse } from "../types/common";
import type {
  Application,
  ApplicationWithProgram,
  ApplicationStatus,
  ApplicationReviewResponse,
  ProgramStatsResponse
} from "../types/application";

/**
 * Fetch all applications for a user, optionally filtered by status
 */
export async function fetchApplications(
  userId: string,
  status?: ApplicationStatus
): Promise<ApplicationWithProgram[]> {
  const params = new URLSearchParams({ user_id: userId });
  
  if (status) {
    params.append("status", status);
  }

  const url = `${API_URL}/applications?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch applications: ${response.status}`);
  }

  const data: ApiResponse<ApplicationWithProgram[]> = await response.json();

  if (!data.success || !data.data) {
    throw new Error(data.message || "Failed to fetch applications");
  }

  return data.data;
}

/**
 * Fetch program statistics for a given application
 * Returns main statistics (counts, acceptance/yield rates) and numeric metrics (GPA, SAT, ACT)
 */
export async function fetchProgramStats(
  applicationId: number
): Promise<ProgramStatsResponse> {
  const url = `${API_URL}/applications/${applicationId}/stats`;
  
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Failed to fetch program statistics: ${response.status}`
    );
  }

  const data: ApiResponse<ProgramStatsResponse> = await response.json();

  if (!data.success || !data.data) {
    throw new Error(data.message || "Failed to fetch program statistics");
  }

  return data.data;
}

/**
 * Create a new application with status "interested"
 */
export async function createApplication(
  userId: string,
  programId: number
): Promise<Application> {
  const url = `${API_URL}/applications`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      program_id: programId,
      status: "interested"
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Failed to create application: ${response.status}`);
  }

  const data: ApiResponse<Application> = await response.json();

  if (!data.success || !data.data) {
    throw new Error(data.message || "Failed to create application");
  }

  return data.data;
}

/**
 * Update the status of an existing application
 */
export async function updateApplicationStatus(
  applicationId: number,
  status: ApplicationStatus
): Promise<Application> {
  const url = `${API_URL}/applications/${applicationId}`;
  
  const response = await fetch(url, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Failed to update application: ${response.status}`);
  }

  const data: ApiResponse<Application> = await response.json();

  if (!data.success || !data.data) {
    throw new Error(data.message || "Failed to update application");
  }

  return data.data;
}

/**
 * Delete an application (only allowed if status is "interested")
 */
export async function deleteApplication(applicationId: number): Promise<void> {
  const url = `${API_URL}/applications/${applicationId}`;
  
  const response = await fetch(url, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Failed to delete application: ${response.status}`
    );
  }

  const data: ApiResponse<{ deleted_id: number }> = await response.json();

  if (!data.success) {
    throw new Error(data.message || "Failed to delete application");
  }
}

/**
 * Check eligibility and fetch portfolio for an application without submitting
 * Calls both /check-eligibility and /portfolio endpoints
 * Returns combined eligibility data and portfolio information for user review
 */
export async function reviewApplicationSubmission(
  applicationId: number
): Promise<ApplicationReviewResponse> {
  // Call both endpoints in parallel
  const [eligibilityResponse, portfolioResponse] = await Promise.all([
    fetch(`${API_URL}/applications/${applicationId}/check-eligibility`),
    fetch(`${API_URL}/applications/${applicationId}/portfolio`)
  ]);

  if (!eligibilityResponse.ok) {
    const errorData = await eligibilityResponse.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Failed to check eligibility: ${eligibilityResponse.status}`
    );
  }

  if (!portfolioResponse.ok) {
    const errorData = await portfolioResponse.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `Failed to fetch portfolio: ${portfolioResponse.status}`
    );
  }

  const eligibilityData = await eligibilityResponse.json();
  const portfolioData = await portfolioResponse.json();

  if (!eligibilityData.success || !eligibilityData.data) {
    throw new Error(eligibilityData.message || "Failed to check eligibility");
  }

  if (!portfolioData.success || !portfolioData.data) {
    throw new Error(portfolioData.message || "Failed to fetch portfolio");
  }

  // Combine the results to match the expected SubmitApplicationResponse format
  return {
    eligibility: eligibilityData.data,
    portfolio: portfolioData.data
  };
}
