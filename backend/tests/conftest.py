import pytest
from unittest.mock import MagicMock
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.document import Document

@pytest.fixture
def mock_db():
    """
    Mock SQLAlchemy database session.
    """
    db = MagicMock(spec=Session)
    return db

@pytest.fixture
def sample_user():
    return User(
        id="user-123-uuid",
        email="test@example.com",
        hashed_password="mockedhashpassword",
        role="user",
        is_active=True
    )

@pytest.fixture
def sample_admin():
    return User(
        id="admin-456-uuid",
        email="admin@example.com",
        hashed_password="mockedhashpassword",
        role="admin",
        is_active=True
    )

@pytest.fixture
def sample_document():
    return Document(
        id="doc-999-uuid",
        title="Test Doc",
        filename="test.pdf",
        file_url="https://res.cloudinary.com/mock/raw/upload/test.pdf",
        cloudinary_public_id="mock_id_123",
        content="This is sample test content for document analysis.",
        summary="Sample summary",
        key_points=["Point 1", "Point 2"],
        user_id="user-123-uuid"
    )
