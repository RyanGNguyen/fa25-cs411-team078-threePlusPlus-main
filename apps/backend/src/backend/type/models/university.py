from pydantic import BaseModel, Field
from ..common import make_update_model


class University(BaseModel):
    university_id: int
    university_name: str = Field(..., max_length=255)
    street_addr: str | None = Field(None, max_length=255)
    city: str | None = Field(None, max_length=100)
    state: str | None = Field(None, max_length=50)
    zip_code: str | None = Field(None, max_length=20)
    country: str | None = Field(None, max_length=100)


UNIVERSITY_EXCLUDE_FIELDS = {"university_id"}

UniversityUpdate: type = make_update_model(University, name="UniversityUpdate", exclude_fields=UNIVERSITY_EXCLUDE_FIELDS)
