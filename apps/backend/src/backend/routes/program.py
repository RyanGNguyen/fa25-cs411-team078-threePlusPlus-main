from fastapi import APIRouter, Query, HTTPException
from typing import Any
from decimal import Decimal
import logging

from type.models.program import AcademicProgram as Program, AcademicProgramUpdate as ProgramUpdate
from type.common import Response, PaginationMetadata
from db.connection import getconn

programRouter = APIRouter(prefix="/programs", tags=["Program"])

#logging.basicConfig(filename="program_route.log", filemode="a", level=logging.INFO)

# --- LIST / SEARCH ---
@programRouter.get("/", response_model=Response)
async def get_programs(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    sort_by: str | None = Query(None),
    order: str = Query("asc", regex="^(asc|desc)$"),
    program_name: str | None = Query(None, max_length=255),
    university_name: str | None = Query(None, max_length=255),
    degree_type: str | None = Query(None, max_length=50),
    department: str | None = Query(None, max_length=255),
    tuition: Decimal | None = Query(None, ge=0),
    gpa: Decimal | None = Query(None, ge=0, le=4, alias="gpa"),
    sat: int | None = Query(None, ge=200, le=1600, alias="sat"),
    act: int | None = Query(None, ge=1, le=36, alias="act"),
    lsat: int | None = Query(None, ge=120, le=180, alias="lsat"),
    mcat: int | None = Query(None, ge=472, le=528, alias="mcat"),
    gmat: int | None = Query(None, ge=200, le=800, alias="gmat"),
    dat: int | None = Query(None, ge=1, le=30, alias="dat"),
    recommendation_letter: int | None = Query(None, ge=0, le=10, alias="recommendation_letter")
):
    # Build dynamic WHERE clause
    where_clauses = []
    params: list[Any] = []

    # String filters
    if degree_type:
        where_clauses.append("p.degree_type=%s")
        params.append(degree_type)
    if department:
        where_clauses.append("p.department LIKE %s")
        params.append(f"%{department}%")
    if program_name:
        where_clauses.append("p.program_name LIKE %s")
        params.append(f"%{program_name}%")
    if university_name:
        where_clauses.append("u.university_name LIKE %s")
        params.append(f"%{university_name}%")

    # Numeric filters (<=)
    numeric_fields = {
        "tuition": tuition,
        "GPA": gpa,
        "SAT": sat,
        "ACT": act,
        "LSAT": lsat,
        "MCAT": mcat,
        "GMAT": gmat,
        "DAT": dat,
        "recommendation_letter": recommendation_letter
    }
    for field, value in numeric_fields.items():
        if value is not None:
            if field == "tuition":
                where_clauses.append(f"p.tuition <= %s")
            else:
                where_clauses.append(f"p.{field} >= %s")
            params.append(value)

    # Combine WHERE clause
    where_sql = " AND ".join(where_clauses) if where_clauses else "1"

    # Build ORDER BY clause
    order_by = ""
    if sort_by in {"program_name", "department", "degree_type", "tuition", "gpa", "sat", "act", "lsat", "mcat", "gmat", "dat", "recommendation_letter"}:
        tests = {"gpa", "sat", "act", "lsat", "mcat", "gmat", "dat"}
        order_by = f" ORDER BY p.{sort_by.upper() if sort_by in tests else sort_by} {order.upper()}"
    elif sort_by == "university_name":
        order_by = f" ORDER BY u.university_name {order.upper()}"
    
    offset = (page-1) * per_page
    # Use window function to get total count in single query
    sql = f"""
        SELECT p.*, u.university_name, COUNT(*) OVER() AS total_count
        FROM main.Academic_Program p
        JOIN main.University u ON p.university_id = u.university_id
        WHERE {where_sql}
        {order_by}
        LIMIT %s OFFSET %s
    """
    data_params = params + [per_page, offset]
    
    results = None
    try:
        async with await getconn() as conn:
            async with conn.cursor() as cursor:
                await cursor.execute(sql, data_params)
                results = await cursor.fetchall()
                # Extract total_count from first row (all rows have same total_count)
                total_records = results[0]["total_count"] if results else 0
                
                # Remove total_count from results before creating models
                for row in results:
                    del row["total_count"]
    except Exception as e:
        logging.info(f"SQL: {sql}")
        logging.info(f"PARAMS: {data_params}")
        logging.debug(f"CURSOR: {type(cursor.cursor)}")
        logging.debug(f"RESULTS: {results}")
        logging.error(e)
        
    if results is None:
        return HTTPException(status_code=404, detail="Programs not found")

    total_pages = max(1, (total_records + per_page - 1) // per_page)
    metadata = PaginationMetadata(
        page=page,
        per_page=per_page,
        total_pages=total_pages,
        total_records=total_records,
    )

    return Response[list[Program]](
        success=True,
        status_code=200,
        message="Programs retrieved",
        data=[Program(**row) for row in results],
        metadata=metadata
    )
    
@programRouter.get("/{program_id}", response_model=Response)
async def get_program(program_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                """SELECT p.*, u.university_name
                FROM Academic_Program p
                JOIN University u ON p.university_id = u.university_id
                WHERE p.program_id=%s""",
                (program_id,)
            )
            result = await cursor.fetchone()

    if not result:
        raise HTTPException(status_code=404, detail="Program not found")

    return Response[Program](
        success=True,
        status_code=200,
        message="Program retrieved",
        data=Program(**result),
        metadata=None
    )


# --- CREATE PROGRAM ---
@programRouter.post("/", response_model=Response)
async def create_program(program: Program):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                """INSERT INTO Academic_Program
                (university_id, department, program_name, degree_type, tuition, GPA, SAT, ACT, LSAT, MCAT, GMAT, DAT, recommendation_letter)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                (
                    program.university_id, program.department, program.program_name, program.degree_type,
                    program.tuition, program.GPA, program.SAT, program.ACT, program.LSAT, program.MCAT,
                    program.GMAT, program.DAT, program.recommendation_letter
                )
            )
            program.program_id = cursor.lastrowid
            
            # Fetch university_name for the response
            await cursor.execute(
                "SELECT university_name FROM University WHERE university_id=%s",
                (program.university_id,)
            )
            university_result = await cursor.fetchone()
            if university_result:
                program.university_name = university_result["university_name"]
        await conn.commit()

    return Response[Program](success=True, status_code=201, message="Program created", data=program, metadata=None)


# --- PATCH PROGRAM ---
@programRouter.patch("/{program_id}", response_model=Response)
async def update_program(program_id: int, payload: ProgramUpdate):
    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields provided for update")

    set_clause = ", ".join([f"{field}=%s" for field in update_data.keys()])
    values = list(update_data.values()) + [program_id]

    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                f"UPDATE Academic_Program SET {set_clause} WHERE program_id=%s",
                values,
            )
        await conn.commit()

    return Response[ProgramUpdate](
        success=True,
        status_code=200,
        message="Program updated",
        data=update_data,
        metadata=None,
    )


# --- DELETE PROGRAM ---
@programRouter.delete("/{program_id}", response_model=Response)
async def delete_program(program_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                "DELETE FROM Academic_Program WHERE program_id=%s",
                (program_id,)
            )
            deleted = cursor.rowcount
        await conn.commit()

    if deleted == 0:
        raise HTTPException(status_code=404, detail="Program not found")

    return Response[dict[str, int]](success=True, status_code=200, message="Program deleted", data={"deleted_id": program_id}, metadata=None)
