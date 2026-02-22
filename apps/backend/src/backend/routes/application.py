from fastapi import APIRouter, HTTPException, Query
from typing import Any
import pymysql.cursors
import logging

from type.models.application import (
    Application,
    ApplicationCreate,
    ApplicationStatusUpdate,
    EligibilityCheck,
    ApplicationPortfolio,
    ProgramStats,
    NumericMetric,
    ProgramStatsResponse
)
from type.common import Response, PaginationMetadata
from db.connection import getconn

applicationRouter = APIRouter(prefix="/applications", tags=["Application"])

#logging.basicConfig(filename="applications_route.log", filemode="a", level=logging.INFO)

# --- GET ALL APPLICATIONS (Dashboard) ---
@applicationRouter.get("/", response_model=Response)
async def get_applications(
    user_id: str | None = Query(None, max_length=63),
    status: str | None = Query(None, max_length=50),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
):
    """
    Get all applications, optionally filtered by user_id and status.
    Returns applications with program details for dashboard view.
    """
    where_clauses = []
    params: list[Any] = []

    if user_id is not None:
        where_clauses.append("ups.user_id=%s")
        params.append(user_id)

    if status is not None:
        where_clauses.append("ups.status=%s")
        params.append(status)

    where_sql = " AND ".join(where_clauses) if where_clauses else "1"

    # Join with Academic_Program to get program details for dashboard
    # Use window function to get total count in single query
    offset = (page - 1) * per_page
    sql = f"""
        SELECT 
            ups.application_id,
            ups.user_id,
            ups.program_id,
            ups.status,
            ups.created_at,
            ups.updated_at,
            ap.program_name,
            ap.department,
            ap.degree_type,
            ap.tuition,
            u.university_name,
            COUNT(*) OVER() AS total_count
        FROM main.User_Program_Status ups
        INNER JOIN main.Academic_Program ap ON ups.program_id = ap.program_id
        INNER JOIN main.University u ON ap.university_id = u.university_id
        WHERE {where_sql}
        ORDER BY ups.updated_at DESC
        LIMIT %s OFFSET %s
    """

    data_params = params + [per_page, offset]

    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            await cursor.execute(sql, data_params)
            results = await cursor.fetchall()
            
            # Extract total_count from first row (all rows have same total_count)
            total_records = results[0]["total_count"] if results else 0
            
            # Remove total_count from results before returning
            for row in results:
                del row["total_count"]

    total_pages = max(1, (total_records + per_page - 1) // per_page)
    metadata = PaginationMetadata(
        page=page,
        per_page=per_page,
        total_pages=total_pages,
        total_records=total_records,
    )

    return Response[list[dict]](
        success=True,
        status_code=200,
        message="Applications retrieved",
        data=results,
        metadata=metadata
    )


# --- POST APPLICATION (Create with status 'interested') ---
@applicationRouter.post("/", response_model=Response)
async def create_application(application: ApplicationCreate):
    """
    Create a new application. Defaults to status 'interested' if not specified.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            # Verify user exists
            await cursor.execute(
                "SELECT user_id FROM main.App_User WHERE user_id=%s",
                (application.user_id,)
            )
            if not await cursor.fetchone():
                raise HTTPException(status_code=404, detail="User not found")

            # Verify program exists
            await cursor.execute(
                "SELECT program_id FROM main.Academic_Program WHERE program_id=%s",
                (application.program_id,)
            )
            if not await cursor.fetchone():
                raise HTTPException(status_code=404, detail="Program not found")

            # Check if application already exists
            await cursor.execute(
                "SELECT * FROM main.User_Program_Status WHERE user_id=%s AND program_id=%s",
                (application.user_id, application.program_id)
            )
            existing = await cursor.fetchone()
            
            if existing:
                raise HTTPException(
                    status_code=400,
                    detail="Application already exists for this user and program"
                )

            # Insert new application
            await cursor.execute(
                """INSERT INTO main.User_Program_Status (user_id, program_id, status)
                   VALUES (%s, %s, %s)""",
                (application.user_id, application.program_id, application.status)
            )
            application_id = cursor.lastrowid
            
            # Fetch the created application
            await cursor.execute(
                "SELECT * FROM main.User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            result = await cursor.fetchone()

    return Response[Application](
        success=True,
        status_code=201,
        message="Application created",
        data=Application(**result),
        metadata=None
    )


# --- PATCH APPLICATION (Update status only) ---
@applicationRouter.patch("/{application_id}", response_model=Response)
async def update_application_status(
    application_id: int,
    payload: ApplicationStatusUpdate
):
    """
    Update only the status of an application.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            # Check if application exists
            await cursor.execute(
                "SELECT * FROM User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            existing = await cursor.fetchone()
            
            if not existing:
                raise HTTPException(status_code=404, detail="Application not found")

            # Update status
            await cursor.execute(
                "UPDATE User_Program_Status SET status=%s WHERE application_id=%s",
                (payload.status, application_id)
            )
            
            # Fetch updated application
            await cursor.execute(
                "SELECT * FROM User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            result = await cursor.fetchone()

    return Response[Application](
        success=True,
        status_code=200,
        message="Application status updated",
        data=Application(**result),
        metadata=None
    )


# --- DELETE APPLICATION (Only if status is 'interested') ---
@applicationRouter.delete("/{application_id}", response_model=Response)
async def delete_application(application_id: int):
    """
    Delete an application. Only allowed if current status is 'interested'.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            # Check if application exists and get its status
            await cursor.execute(
                "SELECT * FROM User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            existing = await cursor.fetchone()
            
            
            if not existing:
                raise HTTPException(status_code=404, detail="Application not found")

            # Check if status is 'interested'
            if existing["status"].lower() != "interested":
                raise HTTPException(
                    status_code=400,
                    detail=f"Cannot delete application with status '{existing['status']}'. Only applications with status 'interested' can be deleted."
                )

            # Delete the application
            await cursor.execute(
                "DELETE FROM User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            deleted = cursor.rowcount

    if deleted == 0:
        raise HTTPException(status_code=404, detail="Application not found")

    return Response[dict[str, int]](
        success=True,
        status_code=200,
        message="Application deleted",
        data={"deleted_id": application_id},
        metadata=None
    )


# --- GET ELIGIBILITY CHECK ---
@applicationRouter.get("/{application_id}/check-eligibility", response_model=Response)
async def check_eligibility(application_id: int):
    """
    Check eligibility for an application.
    Returns eligibility data comparing user stats against program requirements and admitted student averages.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            # Check if application exists
            await cursor.execute(
                "SELECT user_id, program_id FROM main.User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            existing = await cursor.fetchone()

            if not existing:
                raise HTTPException(
                    status_code=404,
                    detail=f"Application not found: application_id={application_id}"
                )

            user_id = existing["user_id"]
            program_id = existing["program_id"]

            # =========================================
            # Eligibility Check Query
            # =========================================
            eligibility_query = """
                WITH Program_Requirements AS (
                    SELECT
                        program_id,
                        program_name,
                        degree_type,
                        GPA AS required_gpa,
                        SAT AS required_sat,
                        ACT AS required_act
                    FROM main.Academic_Program
                    WHERE program_id = %s
                ),
                Admitted_Stats AS (
                    SELECT
                        ups.program_id,
                        AVG(au.GPA) AS avg_admitted_gpa,
                        AVG(au.SAT) AS avg_admitted_sat,
                        AVG(au.ACT) AS avg_admitted_act,
                        COUNT(*) AS total_admitted
                    FROM main.User_Program_Status ups
                    INNER JOIN main.App_User au ON ups.user_id = au.user_id
                    WHERE ups.status IN ('admitted', 'committed')
                        AND ups.program_id = %s
                    GROUP BY ups.program_id
                ),
                User_Stats AS (
                    SELECT
                        user_id,
                        GPA,
                        SAT,
                        ACT,
                        first_name,
                        last_name
                    FROM main.App_User
                    WHERE user_id = %s
                )
                SELECT
                    us.user_id,
                    us.first_name,
                    us.last_name,
                    pr.program_name,
                    pr.degree_type,
                    us.GPA AS user_gpa,
                    us.SAT AS user_sat,
                    us.ACT AS user_act,
                    pr.required_gpa,
                    pr.required_sat,
                    pr.required_act,
                    ROUND(ast.avg_admitted_gpa, 2) AS avg_admitted_gpa,
                    ROUND(ast.avg_admitted_sat, 0) AS avg_admitted_sat,
                    ROUND(ast.avg_admitted_act, 0) AS avg_admitted_act,
                    COALESCE(ast.total_admitted, 0) AS total_admitted,
                    CASE WHEN us.GPA >= COALESCE(pr.required_gpa, 0) THEN 'MEETS' ELSE 'BELOW' END AS gpa_status,
                    CASE WHEN us.SAT >= COALESCE(pr.required_sat, 0) THEN 'MEETS' ELSE 'BELOW' END AS sat_status,
                    CASE WHEN us.ACT >= COALESCE(pr.required_act, 0) THEN 'MEETS' ELSE 'BELOW' END AS act_status,
                    CASE
                        WHEN us.GPA >= COALESCE(pr.required_gpa, 0)
                            AND (us.SAT >= COALESCE(pr.required_sat, 0) OR us.ACT >= COALESCE(pr.required_act, 0))
                        THEN 'ELIGIBLE'
                        ELSE 'REQUIREMENTS_NOT_MET'
                    END AS eligibility
                FROM User_Stats us
                CROSS JOIN Program_Requirements pr
                LEFT JOIN Admitted_Stats ast ON pr.program_id = ast.program_id
            """

            await cursor.execute(eligibility_query, (program_id, program_id, user_id))
            eligibility_result = await cursor.fetchone()

    if not eligibility_result:
        raise HTTPException(status_code=404, detail="Unable to fetch eligibility data")

    eligibility_check = EligibilityCheck(**eligibility_result)

    return Response[EligibilityCheck](
        success=True,
        status_code=200,
        message="Eligibility check completed",
        data=eligibility_check,
        metadata=None
    )

# --- GET APPLICATION PORTFOLIO ---
@applicationRouter.get("/{application_id}/portfolio", response_model=Response)
async def get_application_portfolio(application_id: int):
    """
    Get portfolio information for an application.
    Shows existing applications and other programs at the same university.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            # Check if application exists and get program_id
            await cursor.execute(
                "SELECT user_id, program_id FROM main.User_Program_Status WHERE application_id=%s",
                (application_id,)
            )
            existing = await cursor.fetchone()

            if not existing:
                logging.error(f"Application not found: application_id={application_id}")
                raise HTTPException(status_code=404, detail=f"Application not found: application_id={application_id}")

            user_id = existing["user_id"]
            program_id = existing["program_id"]

            # =========================================
            # Application Portfolio Query
            # =========================================
            portfolio_query = """
                WITH Target_University AS (
                    SELECT u.university_id, u.university_name, u.city, u.state
                    FROM main.Academic_Program ap
                    INNER JOIN main.University u ON ap.university_id = u.university_id
                    WHERE ap.program_id = %s
                )
                SELECT
                    'EXISTING_APPLICATION' AS category,
                    tu.university_name,
                    ap.program_name,
                    ap.degree_type,
                    ups.status,
                    DATE_FORMAT(ups.updated_at, '%%Y-%%m-%%d %%H:%%i:%%s') AS updated_at,
                    applicant_counts.num_applicants
                FROM Target_University tu
                INNER JOIN main.Academic_Program ap ON tu.university_id = ap.university_id
                INNER JOIN main.User_Program_Status ups ON ap.program_id = ups.program_id
                LEFT JOIN (
                    SELECT program_id, COUNT(*) AS num_applicants
                    FROM main.User_Program_Status
                    WHERE status NOT IN ('interested', 'withdrawn')
                    GROUP BY program_id
                ) applicant_counts ON ap.program_id = applicant_counts.program_id
                WHERE ups.user_id = %s

                UNION

                SELECT
                    'OTHER_PROGRAM' AS category,
                    tu.university_name,
                    ap.program_name,
                    ap.degree_type,
                    NULL AS status,
                    NULL AS updated_at,
                    applicant_counts.num_applicants
                FROM Target_University tu
                INNER JOIN main.Academic_Program ap ON tu.university_id = ap.university_id
                LEFT JOIN (
                    SELECT program_id, COUNT(*) AS num_applicants
                    FROM main.User_Program_Status
                    WHERE status NOT IN ('interested', 'withdrawn')
                    GROUP BY program_id
                ) applicant_counts ON ap.program_id = applicant_counts.program_id
                WHERE NOT EXISTS (
                    SELECT 1 FROM main.User_Program_Status ups
                    WHERE ups.user_id = %s
                        AND ups.program_id = ap.program_id
                )
                ORDER BY category, program_name
            """

            await cursor.execute(portfolio_query, (program_id, user_id, user_id))
            portfolio_results = await cursor.fetchall()

    portfolio = [ApplicationPortfolio(**row) for row in portfolio_results]

    return Response[list[ApplicationPortfolio]](
        success=True,
        status_code=200,
        message="Portfolio retrieved successfully",
        data=portfolio,
        metadata=None
    )

# --- GET PROGRAM STATISTICS ---
@applicationRouter.get("/{application_id}/stats", response_model=Response)
async def get_program_stats(application_id: int):
    """
    Get program statistics for a given application.
    Calls the get_program_stats stored procedure with:
    - lookback_months: 24 (hardcoded)
    - numeric_cols: 'GPA,SAT,ACT' (most common metrics)
    
    Returns program counts, acceptance/yield rates, and numeric metrics statistics.
    """
    async with await getconn() as conn:
        async with conn.cursor(pymysql.cursors.DictCursor) as cursor:
            try:
                # First, get the program_id for this application
                await cursor.execute(
                    "SELECT program_id FROM main.User_Program_Status WHERE application_id=%s",
                    (application_id,)
                )
                app_data = await cursor.fetchone()
                
                if not app_data:
                    raise HTTPException(status_code=404, detail="Application not found")
                
                program_id = app_data["program_id"]
                
                # Call the stored procedure
                # CALL get_program_stats(program_id, lookback_months, numeric_cols)
                await cursor.execute(
                    "CALL get_program_stats(%s, %s, %s)",
                    (program_id, 24, 'GPA,SAT,ACT')
                )
                
                # Fetch first result set (main statistics)
                main_stats = await cursor.fetchone()
                
                if not main_stats:
                    raise HTTPException(
                        status_code=404, 
                        detail="No statistics available for this program"
                    )
                
                # Move to next result set (numeric metrics)
                await cursor.execute("SELECT 1")  # Dummy query to move to next result
                await cursor.fetchall()  # Clear any remaining results
                
                # Fetch numeric metrics result set
                numeric_metrics = await cursor.fetchall()
                
                # Build response
                program_stats = ProgramStats(**main_stats)
                metrics = [NumericMetric(**metric) for metric in numeric_metrics]
                
                response_data = ProgramStatsResponse(
                    stats=program_stats,
                    metrics=metrics
                )
                
                return Response[ProgramStatsResponse](
                    success=True,
                    status_code=200,
                    message="Program statistics retrieved successfully",
                    data=response_data,
                    metadata=None
                )
                
            except HTTPException as h:
                logging.debug(h)
                raise
            except Exception as e:
                logging.error(f"Error fetching program stats: {e}")
                raise HTTPException(
                    status_code=500, 
                    detail=f"Failed to fetch program statistics: {str(e)}"
                )
