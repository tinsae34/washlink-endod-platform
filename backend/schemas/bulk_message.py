from pydantic import BaseModel, Field
from typing import Literal
from enum import Enum

class BulkMessageTarget(str, Enum):
    """Target audience for bulk messages"""
    USERS = "users"
    SERVICE_PROVIDERS = "service_providers"
    ALL = "all"

class BulkMessageCreate(BaseModel):
    """Schema for creating bulk messages"""
    message: str = Field(..., min_length=1, max_length=500, description="The message content to send")
    target: BulkMessageTarget = Field(..., description="Target audience: users, service_providers, or all")
    
    class Config:
        json_schema_extra = {
            "example": {
                "message": "Happy New Year from Endode! Wishing you a wonderful year ahead.",
                "target": "all"
            }
        }

class BulkMessageResponse(BaseModel):
    """Response schema for bulk message sending"""
    success: bool
    message: str
    total_recipients: int
    successful_sends: int
    failed_sends: int
    target: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "success": True,
                "message": "Bulk message sent successfully",
                "total_recipients": 150,
                "successful_sends": 148,
                "failed_sends": 2,
                "target": "all"
            }
        }

