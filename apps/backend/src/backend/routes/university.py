from fastapi import APIRouter, Query, HTTPException
from typing import Any

from type.models.university import University, UniversityUpdate
from type.common import Response, PaginationMetadata
from db.connection import getconn

universityRouter = APIRouter(prefix="/university", tags=["University"])

# --- GET list ---
@universityRouter.get("/", response_model=Response)
async def get_universities(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    sort_by: str | None = None,
    order: str = Query("asc", regex="^(asc|desc)$"),
    city: str | None = None,
    state: str | None = None,
    country: str | None = None
):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            where_clauses = ["1=1"]
            params: list[Any] = []

            if city:
                where_clauses.append("city LIKE %s")
                params.append(f"%{city}%")
            if state:
                where_clauses.append("state LIKE %s")
                params.append(f"%{state}%")
            if country:
                where_clauses.append("country LIKE %s")
                params.append(f"%{country}%")

            where_sql = " AND ".join(where_clauses)
            
            order_by = ""
            if sort_by in {"university_name", "city", "state", "country"}:
                order_by = f" ORDER BY {sort_by} {order.upper()}"

            offset = (page-1) * per_page
            # Use window function to get total count in single query
            sql = f"""
                SELECT *, COUNT(*) OVER() AS total_count
                FROM University
                WHERE {where_sql}
                {order_by}
                LIMIT %s OFFSET %s
            """
            params.extend([per_page, offset])
            await cursor.execute(sql, params)
            results = await cursor.fetchall()
            
            # Extract total_count from first row (all rows have same total_count)
            total_records = results[0]["total_count"] if results else 0
            
            # Remove total_count from results before creating models
            for row in results:
                del row["total_count"]

    total_pages = max(1, (total_records + per_page - 1)//per_page)
    metadata = PaginationMetadata(
        page=page,
        per_page=per_page,
        total_pages=total_pages,
        total_records=total_records,
    )

    return Response[list[University]](
        success=True,
        status_code=200,
        message="Universities retrieved",
        data=[University(**row) for row in results],
        metadata=metadata
    )


# --- GET single ---
@universityRouter.get("/{university_id}", response_model=Response)
async def get_university(university_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("SELECT * FROM University WHERE university_id=%s", (university_id,))
            result = await cursor.fetchone()

    if not result:
        raise HTTPException(status_code=404, detail="University not found")

    return Response[University](
        success=True,
        status_code=200,
        message="University retrieved",
        data=University(**result),
        metadata=None
    )


# --- POST ---
@universityRouter.post("/", response_model=Response)
async def create_university(university: University):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                """INSERT INTO University (university_name, street_addr, city, state, zip_code, country)
                VALUES (%s,%s,%s,%s,%s,%s)""",
                (university.university_name, university.street_addr, university.city,
                 university.state, university.zip_code, university.country)
            )
            university.university_id = cursor.lastrowid
        await conn.commit()

    return Response[University](success=True, status_code=201, message="University created", data=university, metadata=None)


# --- PATCH ---
@universityRouter.patch("/{university_id}", response_model=Response)
async def update_university(university_id: int, payload: UniversityUpdate):
    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields provided for update")

    # Generate dynamic SQL
    set_clause = ", ".join([f"{field}=%s" for field in update_data.keys()])
    values = list(update_data.values()) + [university_id]

    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                f"UPDATE University SET {set_clause} WHERE university_id=%s",
                values,
            )
        await conn.commit()

    return Response[UniversityUpdate](
        success=True,
        status_code=200,
        message="University updated",
        data=update_data,
        metadata=None,
    )


# --- DELETE ---
@universityRouter.delete("/{university_id}", response_model=Response)
async def delete_university(university_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("DELETE FROM University WHERE university_id=%s", (university_id,))
            deleted = cursor.rowcount
        await conn.commit()

    if deleted == 0:
        raise HTTPException(status_code=404, detail="University not found")

    return Response[dict[str, int]](success=True, status_code=200, message="University deleted", data={"deleted_id": university_id}, metadata=None)
