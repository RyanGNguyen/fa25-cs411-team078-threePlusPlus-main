from fastapi import APIRouter, Query, HTTPException
from typing import Any

from type.models.high_school import HighSchool, HighSchoolUpdate
from type.common import Response, PaginationMetadata
from db.connection import getconn

highSchoolRouter = APIRouter(prefix="/highschool", tags=["HighSchool"])

# --- GET list ---
@highSchoolRouter.get("/", response_model=Response)
async def get_highschools(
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
            if sort_by in {"school_name", "city", "state", "country"}:
                order_by = f" ORDER BY {sort_by} {order.upper()}"

            offset = (page-1) * per_page
            # Use window function to get total count in single query
            sql = f"""
                SELECT *, COUNT(*) OVER() AS total_count
                FROM High_School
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

    return Response[list[HighSchool]](
        success=True,
        status_code=200,
        message="High schools retrieved",
        data=[HighSchool(**row) for row in results],
        metadata=metadata
    )


# --- GET single ---
@highSchoolRouter.get("/{school_id}", response_model=Response)
async def get_highschool(school_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("SELECT * FROM High_School WHERE school_id=%s", (school_id,))
            result = await cursor.fetchone()

    if not result:
        raise HTTPException(status_code=404, detail="High school not found")

    return Response[HighSchool](success=True, status_code=200, message="High school retrieved",
                    data=HighSchool(**result), metadata=None)


# --- POST ---
@highSchoolRouter.post("/", response_model=Response)
async def create_highschool(school: HighSchool):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                """INSERT INTO High_School (school_name, street_addr, city, state, zip_code, country)
                VALUES (%s,%s,%s,%s,%s,%s)""",
                (school.school_name, school.street_addr, school.city, school.state, school.zip_code, school.country)
            )
            school.school_id = cursor.lastrowid
        await conn.commit()

    return Response[HighSchool](success=True, status_code=201, message="High school created", data=school, metadata=None)


# --- PATCH ---
@highSchoolRouter.patch("/{school_id}", response_model=Response)
async def update_highschool(school_id: int, payload: HighSchoolUpdate):
    update_data = payload.model_dump(exclude_unset=True)   # Only send provided fields

    if not update_data:
        return Response(
            success=False,
            status_code=400,
            message="No fields provided for update",
            data=None,
            metadata=None
        )

    # Dynamically build SET clause
    set_clause = ", ".join([f"{field} = %s" for field in update_data.keys()])
    values = list(update_data.values())

    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                f"UPDATE High_School SET {set_clause} WHERE school_id=%s",
                (*values, school_id)
            )
        await conn.commit()

    return Response[HighSchoolUpdate](
        success=True,
        status_code=200,
        message="High school updated",
        data=update_data,
        metadata=None
    )


# --- DELETE ---
@highSchoolRouter.delete("/{school_id}", response_model=Response)
async def delete_highschool(school_id: int):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("DELETE FROM High_School WHERE school_id=%s", (school_id,))
            deleted = cursor.rowcount
        await conn.commit()

    if deleted == 0:
        raise HTTPException(status_code=404, detail="High school not found")

    return Response[dict[str, int]](success=True, status_code=200, message="High school deleted", data={"deleted_id": school_id}, metadata=None)
