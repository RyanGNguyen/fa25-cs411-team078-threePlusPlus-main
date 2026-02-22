from pydantic import BaseModel, Field
from datetime import datetime
from decimal import Decimal
from ..common import make_update_model


class AppUser(BaseModel):
    user_id: str = Field(min_length=1, max_length=63)
    password_hash: str = Field(..., max_length=255)
    user_name: str | None = Field(None, max_length=100)
    created_at: datetime | None = None

    first_name: str | None = Field(None, max_length=100)
    last_name: str | None = Field(None, max_length=100)

    school_id: int | None = None
    program_id: int | None = None

    GPA: Decimal | None = Field(None, ge=0, le=4)
    SAT: int | None = Field(None, ge=200, le=1600)
    ACT: int | None = Field(None, ge=1, le=36)
    GRE: int | None = Field(None, ge=260, le=340)
    GMAT: int | None = Field(None, ge=200, le=800)
    LSAT: int | None = Field(None, ge=120, le=180)
    DAT: int | None = Field(None, ge=1, le=30)
    MCAT: int | None = Field(None, ge=472, le=528)


APPUSER_EXCLUDE_FIELDS = {"user_id", "password_hash", "created_at"}

AppUserUpdate: type = make_update_model(AppUser, name="AppUserUpdate", exclude_fields=APPUSER_EXCLUDE_FIELDS)
