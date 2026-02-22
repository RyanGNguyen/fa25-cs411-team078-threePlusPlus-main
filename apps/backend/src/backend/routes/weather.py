from fastapi import APIRouter, Query, HTTPException
from typing import Any

from type.models.weather import Weather, WeatherUpdate
from type.common import Response
from db.connection import getconn

weatherRouter = APIRouter(prefix="/weather", tags=["Weather"])

@weatherRouter.get("/", response_model=Response)
async def get_weather(latitude: float | None = Query(None), longitude: float | None = Query(None)):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            sql = "SELECT * FROM Weather WHERE 1=1"
            params: list[Any] = []
            if latitude is not None:
                sql += " AND latitude=%s"
                params.append(latitude)
            if longitude is not None:
                sql += " AND longitude=%s"
                params.append(longitude)

            await cursor.execute(sql, params)
            results = await cursor.fetchall()

    return Response[list[Weather]](success=True, status_code=200, message="Weather data retrieved",
                    data=[Weather(**row) for row in results], metadata=None)


@weatherRouter.get("/single/", response_model=Response)
async def get_single_weather(latitude: float, longitude: float):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("SELECT * FROM Weather WHERE latitude=%s AND longitude=%s", (latitude, longitude))
            result = await cursor.fetchone()

    if not result:
        raise HTTPException(status_code=404, detail="Weather data not found")

    return Response[Weather](success=True, status_code=200, message="Weather data retrieved",
                    data=Weather(**result), metadata=None)


@weatherRouter.post("/", response_model=Response)
async def create_weather(weather: Weather):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                """INSERT INTO Weather (latitude, longitude, average_temperature_fall, average_temperature_spring, average_humidity_fall, average_humidity_spring)
                VALUES (%s,%s,%s,%s,%s,%s)""",
                (weather.latitude, weather.longitude, weather.average_temperature_fall,
                 weather.average_temperature_spring, weather.average_humidity_fall, weather.average_humidity_spring)
            )
        await conn.commit()

    return Response[Weather](success=True, status_code=201, message="Weather data created", data=weather, metadata=None)


# --- PATCH ---
@weatherRouter.patch("", response_model=Response)
async def update_weather(lat: float, lon: float, payload: WeatherUpdate):
    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields provided for update")

    set_clause = ", ".join([f"{field}=%s" for field in update_data.keys()])
    values = list(update_data.values()) + [lat, lon]

    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute(
                f"""
                UPDATE Weather
                SET {set_clause}
                WHERE latitude=%s AND longitude=%s
                """,
                values,
            )
        await conn.commit()

    return Response[WeatherUpdate](
        success=True,
        status_code=200,
        message="Weather record updated",
        data=update_data,
        metadata=None,
    )


@weatherRouter.delete("/", response_model=Response)
async def delete_weather(latitude: float, longitude: float):
    async with await getconn() as conn:
        async with conn.cursor() as cursor:
            await cursor.execute("DELETE FROM Weather WHERE latitude=%s AND longitude=%s", (latitude, longitude))
            deleted_count = cursor.rowcount
        await conn.commit()

    if deleted_count == 0:
        raise HTTPException(status_code=404, detail="Weather data not found")

    return Response[dict[str, int]](success=True, status_code=200, message="Weather data deleted",
                    data={"deleted_latitude": latitude, "deleted_longitude": longitude}, metadata=None)
