from pydantic import BaseModel, create_model
from typing import get_type_hints, Generic, TypeVar

DataT = TypeVar('DataT')
class Metadata(BaseModel):
    pass

class PaginationMetadata(Metadata):
    page: int
    per_page: int
    total_pages: int
    total_records: int


class Response(BaseModel, Generic[DataT]):
    success: bool
    status_code: int
    message: str
    data: DataT
    metadata: PaginationMetadata | None
    

def make_update_model(
    model: type[BaseModel],
    *,
    name: str | None = None,
    exclude_fields: list[str] | None = None
) -> type[BaseModel]:
    """
    Create a new Pydantic model where all fields are optional.
    Excluded fields are not included in the new model.

    Parameters:
        model: The original Pydantic model
        name: Optional name for the generated update model
        exclude_fields: Fields that should *not* be made optional
                        (useful for composite keys or IDs)
    """
    model_name = name or f"{model.__name__}Update"
    exclude_fields = set(exclude_fields or [])

    annotations = get_type_hints(model)

    fields = {}

    for field_name, field_type in annotations.items():
        # All non-excluded fields become optional and default to None
        if field_name not in exclude_fields:
            fields[field_name] = (field_type | None, None)

    return create_model(model_name, **fields)
