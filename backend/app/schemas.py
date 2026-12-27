from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field

class PackageCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    customer_phone: str = ""
    origin: str
    destination: str

class PackageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    tracking_number: str
    customer_name: str
    customer_phone: str
    origin: str
    destination: str
    status: str
    latitude: float
    longitude: float
    created_at: datetime
    updated_at: datetime

class StatusUpdate(BaseModel):
    status: str
    location: str
    latitude: float
    longitude: float
    note: str = ""

class TrackingEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    tracking_number: str
    status: str
    location: str
    latitude: float
    longitude: float
    note: str
    created_at: datetime
