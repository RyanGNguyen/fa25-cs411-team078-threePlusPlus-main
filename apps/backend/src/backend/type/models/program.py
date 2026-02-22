from pydantic import BaseModel, Field
from decimal import Decimal
from ..common import make_update_model


class AcademicProgram(BaseModel):
    program_id: int
    university_id: int
    university_name: str | None = Field(None, max_length=255)

    department: str | None = Field(None, max_length=255)
    program_name: str | None = Field(None, max_length=255)
    degree_type: str | None = Field(None, max_length=50)

    tuition: Decimal | None = Field(None, ge=0)
    GPA: Decimal | None = Field(None, ge=0, le=4)

    SAT: int | None = Field(None, ge=200, le=1600)
    ACT: int | None = Field(None, ge=1, le=36)
    LSAT: int | None = Field(None, ge=120, le=180)
    MCAT: int | None = Field(None, ge=472, le=528)
    GMAT: int | None = Field(None, ge=200, le=800)
    DAT: int | None = Field(None, ge=1, le=30)

    recommendation_letter: int | None = Field(None, ge=0, le=10)


# program_id and university_id should NOT be patchable
ACADEMIC_PROGRAM_EXCLUDE_FIELDS = {"program_id", "university_id", "university_name"}

AcademicProgramUpdate: type = make_update_model(AcademicProgram, name="AcademicProgramUpdate", exclude_fields=ACADEMIC_PROGRAM_EXCLUDE_FIELDS)
