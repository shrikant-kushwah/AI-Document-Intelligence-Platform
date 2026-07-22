import pytest
from unittest.mock import MagicMock, patch
from fastapi import HTTPException
from app.services.document import DocumentService
from app.repositories.document import DocumentRepository
from app.schemas.document import DocumentCreate
from app.models.document import Document

@patch("app.services.document.cloudinary.uploader.upload")
def test_upload_to_cloudinary(mock_upload):
    mock_upload.return_value = {
        "secure_url": "https://res.cloudinary.com/test/raw/upload/test.pdf",
        "public_id": "test_public_id"
    }
    
    with patch("app.services.document.settings") as mock_settings:
        mock_settings.CLOUDINARY_CLOUD_NAME = "test_cloud"
        res = DocumentService.upload_to_cloudinary(b"file_bytes", "test.pdf")
        assert res["url"] == "https://res.cloudinary.com/test/raw/upload/test.pdf"
        assert res["public_id"] == "test_public_id"

@patch("app.services.document.cloudinary.uploader.destroy")
def test_delete_from_cloudinary(mock_destroy):
    mock_destroy.return_value = {"result": "ok"}
    
    with patch("app.services.document.settings") as mock_settings:
        mock_settings.CLOUDINARY_CLOUD_NAME = "test_cloud"
        res = DocumentService.delete_from_cloudinary("test_public_id")
        assert res is True

def test_document_repository_create(mock_db):
    doc_repo = DocumentRepository(mock_db)
    doc_in = DocumentCreate(
        title="Sample Doc",
        filename="sample.pdf",
        file_url="https://cloudinary.com/doc",
        cloudinary_public_id="cloudinary_id_123",
        content="extracted content text",
        summary="extracted summary",
        key_points=["Point A", "Point B"]
    )
    
    doc_repo.create(doc_in, user_id="user-uuid-123")
    assert mock_db.add.called
    assert mock_db.commit.called

def test_document_repository_list_by_user(mock_db, sample_document):
    doc_repo = DocumentRepository(mock_db)
    
    # Setup mock query chain
    mock_query = mock_db.query.return_value
    mock_filter = mock_query.filter.return_value
    mock_order_by = mock_filter.order_by.return_value
    mock_offset = mock_order_by.offset.return_value
    mock_limit = mock_offset.limit.return_value
    
    mock_limit.all.return_value = [sample_document]
    mock_filter.count.return_value = 1
    
    items, total = doc_repo.list_by_user(user_id="user-123-uuid", role="user")
    
    assert total == 1
    assert items[0].id == "doc-999-uuid"
    assert items[0].title == "Test Doc"
