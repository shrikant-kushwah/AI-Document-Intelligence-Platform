import os
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Document Intelligence Platform"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/aidip",
        validation_alias="DATABASE_URL"
    )
    
    # Security
    JWT_SECRET_KEY: str = Field(
        default="supersecretaccesskeyforaidipdev",
        validation_alias="JWT_SECRET_KEY"
    )
    JWT_REFRESH_SECRET_KEY: str = Field(
        default="supersecretrefreshkeyforaidipdev",
        validation_alias="JWT_REFRESH_SECRET_KEY"
    )
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Gemini
    GEMINI_API_KEY: str = Field(
        default="",
        validation_alias="GEMINI_API_KEY"
    )
    
    # Cloudinary
    CLOUDINARY_CLOUD_NAME: str = Field(default="", validation_alias="CLOUDINARY_CLOUD_NAME")
    CLOUDINARY_API_KEY: str = Field(default="", validation_alias="CLOUDINARY_API_KEY")
    CLOUDINARY_API_SECRET: str = Field(default="", validation_alias="CLOUDINARY_API_SECRET")
    
    # OCR Tesseract Path (for Windows installation, fallback to default)
    TESSERACT_CMD: str = Field(
        default=r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        validation_alias="TESSERACT_CMD"
    )
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
