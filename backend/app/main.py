from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter

from app.config.config import settings
from app.database.session import engine, Base
from app.core.exceptions import setup_exception_handlers
from app.middleware.auth import get_graphql_context
from app.graphql.schema import schema
from app.api.v1.endpoints import auth, documents

# Create database tables automatically
# Note: In production, Alembic migrations are preferred. For this self-contained platform,
# auto-creating tables on startup ensures seamless execution.
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Database table creation skipped or failed (check DB connection): {str(e)}")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
# Allow local React dev server and credentials
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register REST Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(documents.router, prefix=f"{settings.API_V1_STR}/documents", tags=["documents"])

# Mount GraphQL Router
graphql_app = GraphQLRouter(
    schema,
    context_getter=get_graphql_context
)
app.include_router(graphql_app, prefix="/graphql", tags=["graphql"])

# Setup Global Exception Handlers
setup_exception_handlers(app)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "rest_api_docs": "/docs",
        "graphql_endpoint": "/graphql"
    }
