from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional, List, Tuple
from app.models.document import Document
from app.schemas.document import DocumentCreate

class DocumentRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, doc_id: str) -> Optional[Document]:
        return self.db.query(Document).filter(Document.id == doc_id).first()

    def create(self, doc_in: DocumentCreate, user_id: str) -> Document:
        db_doc = Document(
            title=doc_in.title,
            filename=doc_in.filename,
            file_url=doc_in.file_url,
            cloudinary_public_id=doc_in.cloudinary_public_id,
            content=doc_in.content,
            summary=doc_in.summary,
            key_points=doc_in.key_points,
            user_id=user_id
        )
        self.db.add(db_doc)
        self.db.commit()
        self.db.refresh(db_doc)
        return db_doc

    def update_ai_metadata(self, doc_id: str, content: str, summary: str, key_points: List[str]) -> Optional[Document]:
        db_doc = self.get_by_id(doc_id)
        if db_doc:
            db_doc.content = content
            db_doc.summary = summary
            db_doc.key_points = key_points
            self.db.commit()
            self.db.refresh(db_doc)
        return db_doc

    def list_by_user(
        self, 
        user_id: str, 
        role: str,
        search: Optional[str] = None, 
        skip: int = 0, 
        limit: int = 10
    ) -> Tuple[List[Document], int]:
        query = self.db.query(Document)
        
        # If not admin, restrict to user's documents
        if role != "admin":
            query = query.filter(Document.user_id == user_id)
            
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                or_(
                    Document.title.ilike(search_filter),
                    Document.filename.ilike(search_filter)
                )
            )
            
        total = query.count()
        items = query.order_by(Document.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def delete(self, doc_id: str) -> bool:
        db_doc = self.get_by_id(doc_id)
        if db_doc:
            self.db.delete(db_doc)
            self.db.commit()
            return True
        return False
