from pydantic import BaseModel, Field
from decimal import Decimal
from ..common import make_update_model


class Weather(BaseModel):
    latitude: Decimal = Field(..., ge=Decimal("-90"), le=Decimal("90"))
    longitude: Decimal = Field(..., ge=Decimal("-180"), le=Decimal("180"))

    average_temperature_fall: Decimal | None = None
    average_temperature_spring: Decimal | None = None

    average_humidity_fall: Decimal | None = Field(None, ge=0, le=100)
    average_humidity_spring: Decimal | None = Field(None, ge=0, le=100)


WEATHER_EXCLUDE_FIELDS = {"latitude", "longitude"}

WeatherUpdate: type = make_update_model(Weather, name="WeatherUpdate", exclude_fields=WEATHER_EXCLUDE_FIELDS)
