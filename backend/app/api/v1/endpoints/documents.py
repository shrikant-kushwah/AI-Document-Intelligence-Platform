from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from typing import Optional, List

from app.database.session import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.repositories.document import DocumentRepository
from app.schemas.document import DocumentCreate, DocumentResponse, DocumentHistoryResponse, RAGQueryRequest, RAGQueryResponse
from app.services.document import DocumentService
from app.services.ai import AIService

router = APIRouter()

@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check file size limit (let's say 15MB)
    MAX_FILE_SIZE = 15 * 1024 * 1024
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the 15MB limit."
        )

    # 1. Parse and extract text content (also handles scanned OCR fallback)
    doc_service = DocumentService()
    extracted_text = doc_service.extract_text(file_bytes, file.filename)
    
    # 2. Upload raw file to Cloudinary
    upload_result = doc_service.upload_to_cloudinary(file_bytes, file.filename)
    
    # 3. Generate summary and key points using Google Gemini AI
    ai_service = AIService()
    summary, key_points = ai_service.generate_summary_and_key_points(extracted_text)
    
    # 4. Save to Database
    doc_title = title or file.filename.rsplit(".", 1)[0]
    doc_create = DocumentCreate(
        title=doc_title,
        filename=file.filename,
        file_url=upload_result["url"],
        cloudinary_public_id=upload_result["public_id"],
        content=extracted_text,
        summary=summary,
        key_points=key_points
    )
    
    doc_repo = DocumentRepository(db)
    document = doc_repo.create(doc_create, user_id=current_user.id)
    
    # 5. Build and persist FAISS vector store local index for RAG
    ai_service.create_vector_store(document.id, extracted_text)
    
    return document

@router.get("/", response_model=List[DocumentHistoryResponse])
def get_documents_history(
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc_repo = DocumentRepository(db)
    documents, _ = doc_repo.list_by_user(
        user_id=current_user.id,
        role=current_user.role,
        search=search,
        skip=skip,
        limit=limit
    )
    return documents

@router.get("/{doc_id}", response_model=DocumentResponse)
def get_document_details(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc_repo = DocumentRepository(db)
    document = doc_repo.get_by_id(doc_id)
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
        
    # Check permissions (Owner or Admin)
    if current_user.role != "admin" and document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this document"
        )
        
    return document

@router.delete("/{doc_id}", status_code=status.HTTP_200_OK)
def delete_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc_repo = DocumentRepository(db)
    document = doc_repo.get_by_id(doc_id)
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
        
    # Check permissions
    if current_user.role != "admin" and document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this document"
        )

    # 1. Delete from Cloudinary
    doc_service = DocumentService()
    doc_service.delete_from_cloudinary(document.cloudinary_public_id)
    
    # 2. Delete FAISS vector store locally
    ai_service = AIService()
    ai_service.delete_vector_store(doc_id)
    
    # 3. Delete from DB
    doc_repo.delete(doc_id)
    
    return {"message": "Document deleted successfully"}

@router.post("/{doc_id}/query", response_model=RAGQueryResponse)
def query_document(
    doc_id: str,
    payload: RAGQueryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc_repo = DocumentRepository(db)
    document = doc_repo.get_by_id(doc_id)
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
        
    # Check permissions
    if current_user.role != "admin" and document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to query this document"
        )

    ai_service = AIService()
    rag_result = ai_service.query_document(doc_id, payload.query)
    
    return RAGQueryResponse(
        answer=rag_result["answer"],
        sources=rag_result["sources"]
    )

@router.get("/{doc_id}/download")
def download_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc_repo = DocumentRepository(db)
    document = doc_repo.get_by_id(doc_id)
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
        
    # Check permissions
    if current_user.role != "admin" and document.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to download this document"
        )
        
    return RedirectResponse(url=document.file_url)
