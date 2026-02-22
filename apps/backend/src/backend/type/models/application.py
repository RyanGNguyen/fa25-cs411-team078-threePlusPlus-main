from pydantic import BaseModel, Field
from datetime import datetime
from ..common import make_update_model


class Application(BaseModel):
    application_id: int
    user_id: str = Field(min_length=1, max_length=63)
    program_id: int
    status: str = Field(..., max_length=50)
    created_at: datetime | None = None
    updated_at: datetime | None = None


class ApplicationCreate(BaseModel):
    user_id: str = Field(min_length=1, max_length=63)
    program_id: int
    status: str = Field(default="interested", max_length=50)


class ApplicationStatusUpdate(BaseModel):
    status: str = Field(..., max_length=50)


class EligibilityCheck(BaseModel):
    user_id: str
    first_name: str | None
    last_name: str | None
    program_name: str | None
    degree_type: str | None
    
    # User's stats
    user_gpa: float | None
    user_sat: int | None
    user_act: int | None
    
    # Program requirements
    required_gpa: float | None
    required_sat: int | None
    required_act: int | None
    
    # Admitted pool comparison
    avg_admitted_gpa: float | None
    avg_admitted_sat: float | None
    avg_admitted_act: float | None
    total_admitted: int | None
    
    # Eligibility flags
    gpa_status: str
    sat_status: str
    act_status: str
    eligibility: str  # "ELIGIBLE" or "REQUIREMENTS_NOT_MET"


class ApplicationPortfolio(BaseModel):
    category: str  # "EXISTING_APPLICATION" or "OTHER_PROGRAM"
    university_name: str | None
    program_name: str | None
    degree_type: str | None
    status: str | None
    updated_at: str | None
    num_applicants: int | None


APPLICATION_EXCLUDE_FIELDS = {"application_id", "user_id", "program_id", "created_at", "updated_at"}
ApplicationUpdate = make_update_model(Application, name="ApplicationUpdate", exclude_fields=APPLICATION_EXCLUDE_FIELDS)


class NumericMetric(BaseModel):
    program_id: int
    metric_name: str
    avg_val: float | None
    stddev_val: float | None
    min_val: float | None
    q1_val: float | None
    median_val: float | None
    q3_val: float | None
    max_val: float | None


class ProgramStats(BaseModel):
    program_id: int
    program_name: str | None
    num_considering: int
    num_applied: int
    num_admitted: int
    num_committed: int
    acceptance_rate: float | None
    yield_rate: float | None


class ProgramStatsResponse(BaseModel):
    stats: ProgramStats
    metrics: list[NumericMetric]
