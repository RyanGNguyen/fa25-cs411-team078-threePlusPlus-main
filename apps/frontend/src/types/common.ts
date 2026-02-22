export type PaginationMetadata = {
  page: number;
  per_page: number;
  total_pages: number;
  total_records: number;
};

export type ApiResponse<T> = {
  success: boolean;
  status_code: number;
  message: string;
  data: T | null;
  metadata: PaginationMetadata | null;
};
