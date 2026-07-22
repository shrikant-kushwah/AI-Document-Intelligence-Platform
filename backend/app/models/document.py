import uuid
from sqlalchemy import Column, String, Text, JSON, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.session import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    file_url = Column(String(1000), nullable=False) # Cloudinary URL
    cloudinary_public_id = Column(String(255), nullable=False)
    content = Column(Text, nullable=True) # Extracted raw text
    summary = Column(Text, nullable=True) # AI generated summary
    key_points = Column(JSON, nullable=True) # AI generated key points (list of strings)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    owner = relationship("User", back_populates="documents")
