# Applications API Documentation

This document describes how to interact with the `/applications` endpoint from the frontend.

## Base URL

The applications endpoint is available at:
- **Base Path**: `/applications`
- **Full URL**: `{API_URL}/applications` (where `API_URL` already includes `/api/v1` from your `.env.local` configuration)

## Response Format

All endpoints return a standardized response format:

```typescript
interface Response<T> {
  success: boolean;
  status_code: number;
  message: string;
  data: T;
  metadata: PaginationMetadata | null;
}

interface PaginationMetadata {
  page: number;
  per_page: number;
  total_pages: number;
  total_records: number;
}
```

## Endpoints

### 1. Get All Applications

Retrieve applications with optional filtering by `user_id` and `status`. Returns applications with program details for dashboard view.

**Endpoint**: `GET /applications`

**Query Parameters**:
- `user_id` (optional, integer, min: 1): Filter applications by user ID
- `status` (optional, string, max length: 50): Filter applications by status
- `page` (optional, integer, default: 1, min: 1): Page number for pagination
- `per_page` (optional, integer, default: 20, min: 1, max: 100): Number of records per page

**Example Request**:
```typescript
// Get all applications for a specific user
GET /applications?user_id=1&page=1&per_page=20

// Get all applications with status "applied"
GET /applications?status=applied

// Get all applications for a user with specific status
GET /applications?user_id=1&status=interested&page=1&per_page=10
```

**Response** (200 OK):
```typescript
{
  "success": true,
  "status_code": 200,
  "message": "Applications retrieved",
  "data": [
    {
      "application_id": 1,
      "user_id": 1,
      "program_id": 5,
      "status": "interested",
      "created_at": "2024-01-15T10:30:00",
      "updated_at": "2024-01-15T10:30:00",
      "program_name": "Computer Science",
      "department": "Engineering",
      "degree_type": "Masters",
      "tuition": 50000,
      "university_name": "MIT"
    },
    // ... more applications
  ],
  "metadata": {
    "page": 1,
    "per_page": 20,
    "total_pages": 3,
    "total_records": 45
  }
}
```

**Note**: The response includes enriched data with program and university information for dashboard display.

---

### 2. Create Application

Create a new application. Defaults to status `"interested"` if not specified.

**Endpoint**: `POST /applications`

**Request Body**:
```typescript
interface ApplicationCreate {
  user_id: number;
  program_id: number;
  status?: string; // Optional, defaults to "interested", max length: 50
}
```

**Example Request**:
```typescript
POST /applications
Content-Type: application/json

{
  "user_id": 1,
  "program_id": 5,
  "status": "interested" // Optional
}
```

**Response** (201 Created):
```typescript
{
  "success": true,
  "status_code": 201,
  "message": "Application created",
  "data": {
    "application_id": 10,
    "user_id": 1,
    "program_id": 5,
    "status": "interested",
    "created_at": "2024-01-15T10:30:00",
    "updated_at": "2024-01-15T10:30:00"
  },
  "metadata": null
}
```

**Error Responses**:
- `404 Not Found`: User or Program not found
- `400 Bad Request`: Application already exists for this user and program

---

### 3. Update Application Status

Update only the status of an existing application.

**Endpoint**: `PATCH /applications/{application_id}`

**URL Parameters**:
- `application_id` (required, integer): The ID of the application to update

**Request Body**:
```typescript
interface ApplicationStatusUpdate {
  status: string; // Required, max length: 50
}
```

**Example Request**:
```typescript
PATCH /applications/10
Content-Type: application/json

{
  "status": "applied"
}
```

**Response** (200 OK):
```typescript
{
  "success": true,
  "status_code": 200,
  "message": "Application status updated",
  "data": {
    "application_id": 10,
    "user_id": 1,
    "program_id": 5,
    "status": "applied",
    "created_at": "2024-01-15T10:30:00",
    "updated_at": "2024-01-15T11:45:00"
  },
  "metadata": null
}
```

**Error Responses**:
- `404 Not Found`: Application not found

---

### 4. Delete Application

Delete an application. **Only allowed if the current status is `"interested"`**.

**Endpoint**: `DELETE /applications/{application_id}`

**URL Parameters**:
- `application_id` (required, integer): The ID of the application to delete

**Example Request**:
```typescript
DELETE /applications/10
```

**Response** (200 OK):
```typescript
{
  "success": true,
  "status_code": 200,
  "message": "Application deleted",
  "data": {
    "deleted_id": 10
  },
  "metadata": null
}
```

**Error Responses**:
- `404 Not Found`: Application not found
- `400 Bad Request`: Cannot delete application with status other than `"interested"`

**Example Error Response**:
```typescript
{
  "detail": "Cannot delete application with status 'applied'. Only applications with status 'interested' can be deleted."
}
```

---

## TypeScript Type Definitions

For your convenience, here are the TypeScript type definitions you can use in your frontend:

```typescript
// Application Types
interface Application {
  application_id: number;
  user_id: number;
  program_id: number;
  status: string;
  created_at: string | null;
  updated_at: string | null;
}

interface ApplicationWithDetails extends Application {
  program_name: string;
  department: string;
  degree_type: string;
  tuition: number;
  university_name: string;
}

interface ApplicationCreate {
  user_id: number;
  program_id: number;
  status?: string;
}

interface ApplicationStatusUpdate {
  status: string;
}

// Response Types
interface PaginationMetadata {
  page: number;
  per_page: number;
  total_pages: number;
  total_records: number;
}

interface ApiResponse<T> {
  success: boolean;
  status_code: number;
  message: string;
  data: T;
  metadata: PaginationMetadata | null;
}

// Specific Response Types
type GetApplicationsResponse = ApiResponse<ApplicationWithDetails[]>;
type CreateApplicationResponse = ApiResponse<Application>;
type UpdateApplicationResponse = ApiResponse<Application>;
type DeleteApplicationResponse = ApiResponse<{ deleted_id: number }>;
```

---

## Example Frontend Usage

### Fetch Applications with Pagination

```typescript
async function getApplications(
  userId?: number,
  status?: string,
  page: number = 1,
  perPage: number = 20
): Promise<GetApplicationsResponse> {
  const params = new URLSearchParams();
  if (userId) params.append('user_id', userId.toString());
  if (status) params.append('status', status);
  params.append('page', page.toString());
  params.append('per_page', perPage.toString());

  const response = await fetch(`${API_URL}/applications?${params}`);
  if (!response.ok) {
    throw new Error('Failed to fetch applications');
  }
  return response.json();
}
```

### Create Application

```typescript
async function createApplication(
  userId: number,
  programId: number,
  status: string = 'interested'
): Promise<CreateApplicationResponse> {
  const response = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: userId,
      program_id: programId,
      status,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create application');
  }
  return response.json();
}
```

### Update Application Status

```typescript
async function updateApplicationStatus(
  applicationId: number,
  status: string
): Promise<UpdateApplicationResponse> {
  const response = await fetch(`${API_URL}/applications/${applicationId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update application');
  }
  return response.json();
}
```

### Delete Application

```typescript
async function deleteApplication(
  applicationId: number
): Promise<DeleteApplicationResponse> {
  const response = await fetch(`${API_URL}/applications/${applicationId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to delete application');
  }
  return response.json();
}
```

---

## Common Status Values

While the API accepts any string value for status (up to 50 characters), common status values you might use include:

- `"interested"` - User is interested in the program (default for new applications)
- `"applied"` - User has applied to the program
- `"accepted"` - User has been accepted
- `"rejected"` - User has been rejected
- `"waitlisted"` - User is on the waitlist
- `"withdrawn"` - User has withdrawn their application

---

## Error Handling

All endpoints may return standard HTTP error codes:

- **400 Bad Request**: Invalid request data or business rule violation
- **404 Not Found**: Resource (user, program, or application) not found
- **500 Internal Server Error**: Server error

Error responses follow this format:
```typescript
{
  "detail": "Error message describing what went wrong"
}
```

Always check the `response.ok` or `status_code` before accessing the response data.

---

## Notes

1. **Pagination**: The GET endpoint supports pagination. Use `page` and `per_page` query parameters. The response includes pagination metadata.

2. **Status Updates**: Only the status field can be updated via PATCH. Other fields (user_id, program_id) cannot be changed after creation.

3. **Deletion Restrictions**: Applications can only be deleted if their status is `"interested"`. This prevents accidental deletion of applications that have progressed further in the process.

4. **Duplicate Prevention**: The API prevents creating duplicate applications (same user_id and program_id combination).

5. **Enriched Data**: The GET endpoint returns additional program and university information, making it ideal for dashboard displays without requiring additional API calls.