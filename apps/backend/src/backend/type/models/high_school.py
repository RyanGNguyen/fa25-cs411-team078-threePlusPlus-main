from pydantic import BaseModel, Field
from ..common import make_update_model


class HighSchool(BaseModel):
    school_id: int
    school_name: str = Field(..., max_length=255)
    street_addr: str | None = Field(None, max_length=255)
    city: str | None = Field(None, max_length=100)
    state: str | None = Field(None, max_length=50)
    zip_code: str | None = Field(None, max_length=20)
    country: str | None = Field(None, max_length=100)


# Cannot PATCH the primary key
HIGHSCHOOL_EXCLUDE_FIELDS = {"school_id"}

HighSchoolUpdate: type = make_update_model(HighSchool, name="HighSchoolUpdate", exclude_fields=HIGHSCHOOL_EXCLUDE_FIELDS)
