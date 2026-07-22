import strawberry
from typing import List, Optional
from strawberry.types import Info

from app.database.session import SessionLocal
from app.repositories.user import UserRepository
from app.repositories.document import DocumentRepository
from app.services.auth import AuthService
from app.schemas.user import UserCreate, UserLogin

# Define GraphQL Types
@strawberry.type
class UserGraphQLType:
    id: str
    email: str
    role: str
    is_active: bool
    created_at: str
    updated_at: str

@strawberry.type
class DocumentGraphQLType:
    id: str
    title: str
    filename: str
    file_url: str
    summary: Optional[str]
    key_points: Optional[List[str]]
    user_id: str
    created_at: str

@strawberry.type
class AuthTokenGraphQLType:
    access_token: str
    refresh_token: str
    token_type: str
    role: str

@strawberry.type
class Query:
    @strawberry.field
    def me(self, info: Info) -> Optional[UserGraphQLType]:
        user = info.context.get("user")
        if not user:
            return None
        return UserGraphQLType(
            id=user.id,
            email=user.email,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at.isoformat(),
            updated_at=user.updated_at.isoformat()
        )

    @strawberry.field
    def my_documents(self, info: Info, search: Optional[str] = None) -> List[DocumentGraphQLType]:
        user = info.context.get("user")
        if not user:
            raise Exception("Authentication required")
        
        with SessionLocal() as db:
            doc_repo = DocumentRepository(db)
            docs, _ = doc_repo.list_by_user(
                user_id=user.id, 
                role=user.role,
                search=search,
                limit=100
            )
            return [
                DocumentGraphQLType(
                    id=doc.id,
                    title=doc.title,
                    filename=doc.filename,
                    file_url=doc.file_url,
                    summary=doc.summary,
                    key_points=doc.key_points or [],
                    user_id=doc.user_id,
                    created_at=doc.created_at.isoformat()
                ) for doc in docs
            ]

@strawberry.type
class Mutation:
    @strawberry.mutation
    def register_user(self, email: str, password: str) -> UserGraphQLType:
        with SessionLocal() as db:
            auth_service = AuthService(db)
            user_in = UserCreate(email=email, password=password)
            user = auth_service.register_user(user_in)
            return UserGraphQLType(
                id=user.id,
                email=user.email,
                role=user.role,
                is_active=user.is_active,
                created_at=user.created_at.isoformat(),
                updated_at=user.updated_at.isoformat()
            )

    @strawberry.mutation
    def login_user(self, email: str, password: str) -> AuthTokenGraphQLType:
        with SessionLocal() as db:
            auth_service = AuthService(db)
            user_login = UserLogin(email=email, password=password)
            token = auth_service.authenticate_user(user_login)
            return AuthTokenGraphQLType(
                access_token=token.access_token,
                refresh_token=token.refresh_token,
                token_type=token.token_type,
                role=token.role
            )

    @strawberry.mutation
    def refresh_user_token(self, refresh_token: str) -> AuthTokenGraphQLType:
        with SessionLocal() as db:
            auth_service = AuthService(db)
            token = auth_service.refresh_access_token(refresh_token)
            return AuthTokenGraphQLType(
                access_token=token.access_token,
                refresh_token=token.refresh_token,
                token_type=token.token_type,
                role=token.role
            )

schema = strawberry.Schema(query=Query, mutation=Mutation)
