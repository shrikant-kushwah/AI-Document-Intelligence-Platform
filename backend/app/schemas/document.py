from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class DocumentBase(BaseModel):
    title: str
    filename: str
    file_url: str

class DocumentCreate(DocumentBase):
    cloudinary_public_id: str
    content: Optional[str] = None
    summary: Optional[str] = None
    key_points: Optional[List[str]] = None

class DocumentResponse(DocumentBase):
    id: str
    cloudinary_public_id: str
    summary: Optional[str] = None
    key_points: Optional[List[str]] = None
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class DocumentHistoryResponse(BaseModel):
    id: str
    title: str
    filename: str
    file_url: str
    created_at: datetime

    class Config:
        from_attributes = True

class RAGQueryRequest(BaseModel):
    query: str

class RAGQueryResponse(BaseModel):
    answer: str
    sources: List[str]

class DocumentSummaryResponse(BaseModel):
    summary: str
    key_points: List[str]
