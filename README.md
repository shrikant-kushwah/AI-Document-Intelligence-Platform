# AI Document Intelligence Platform

I built this platform to solve a common problem: reading, digesting, and extracting data from a pile of corporate documents is tedious. This is a full-stack SaaS app that lets you upload PDFs, Word documents (`.docx`), and Excel sheets (`.xlsx`), automatically parse their text (including OCR for scanned files), and query them in real-time using a local RAG (Retrieval-Augmented Generation) pipeline.

Here is the rundown of how the system is put together, how it handles files, and how to get it running on your local machine.

---

## 🚀 Key Features

*   **Multi-Format Ingestion**: Upload standard PDFs, Word documents, or Excel sheets.
*   **Automatic OCR Fallback**: If a PDF is scanned or doesn't have selectable text, the app automatically runs it through Tesseract OCR.
*   **AI Summary & Bullet Takeaways**: As soon as a document is processed, Gemini generates a clean executive summary and a list of key points.
*   **Local RAG (Semantic Search)**: You can ask specific questions about figures, policies, or tables in the side chat, and the app retrieves relevant snippets from a local FAISS index before generating an answer.
*   **Session Management**: Complete login/registration flow with automatic JWT access token refresh interceptors.
*   **RBAC (Role-Based Access Control)**: Regular users can only see and delete their own uploads; Admins have access to all documents on the platform.

---

## 🛠️ The Tech Stack

I chose these technologies to keep the system fast, modern, and completely self-contained (no external vector database subscriptions required):

*   **Frontend**: React.js, Redux Toolkit (for session and document states), React Router, Axios, Tailwind CSS, Lucide React
*   **Backend**: Python, FastAPI (for REST endpoints + Strawberry GraphQL integration), PostgreSQL (SQLAlchemy ORM + Psycopg3), PyJWT (token handling), Bcrypt (password hashes)
*   **AI & OCR**: LangChain, Google Gemini API (`gemini-2.5-flash`), Google GenAI Embeddings (`gemini-embedding-001`), FAISS CPU (local vector storage), Tesseract OCR
*   **Storage**: Cloudinary (remote file persistence)
*   **Testing**: Pytest

---

## 🏗️ How it Works (Under the Hood)

Here is a quick look at the processing pipeline:

```mermaid
graph TD
    A[Client React App] -->|Upload File| B(FastAPI Endpoint /upload)
    B -->|Store Raw File| C(Cloudinary Storage)
    B -->|Check File Format| D{File Extension?}
    
    D -->|.docx| E[python-docx Parser]
    D -->|.xlsx| F[openpyxl Parser]
    D -->|.pdf| G[pdfplumber Parser]
    
    G -->|Text Extracted?| H{Standard or Scanned?}
    H -->|Standard| I[Extract Paragraphs]
    H -->|Scanned / Empty| J[Tesseract OCR Fallback]
    
    E & F & I & J -->|Unified Raw Text| K[AIService]
    
    K -->|Prompt| L(Gemini 2.5 Flash)
    L -->|Generate| M[Executive Summary & Key Points]
    
    K -->|Text Chunks| N[Recursive Character Text Splitter]
    N -->|Generate Embeddings| O[Gemini Embedding 001]
    O -->|Build Index| P[Local FAISS Vector DB on Disk]
    
    M & P -->|Save Metadata & Summaries| Q[PostgreSQL Database]
    Q -->|Return Payload| A
```

### 1. Ingestion & Storage
When you drop a file in the UI:
1. It uploads the raw file directly to **Cloudinary** so it is downloadable later.
2. The backend inspects the extension and uses the appropriate parser:
    *   **`.docx`**: Reads paragraphs and loops through tables to preserve grid layouts.
    *   **`.xlsx`**: Concatenates cell grids with sheet delimiters.
    *   **`.pdf`**: Standard character extraction. If empty (scanned image), it uses PIL to render the page at 150 DPI and passes the image to **Tesseract OCR** to pull the text.

### 2. Chunking & Local FAISS Indexing
Instead of uploading text to a cloud-based vector database like Pinecone, I configured it to index files locally:
*   The raw text is split into chunks of `1000` characters (with a `200` overlap) using LangChain's `RecursiveCharacterTextSplitter`.
*   The chunks are converted to vectors using Gemini's embedding model (`gemini-embedding-001`).
*   A local FAISS database folder is compiled and saved on the server's disk at `backend/data/faiss/{document_id}`.

### 3. RAG Q&A Loop
When you query a document:
1. The backend searches the local FAISS index for the top-4 most similar text chunks.
2. It concatenates these chunks and injects them as a reference block into the Gemini prompt.
3. Gemini generates the response. You can toggle the **Show Retrieved Sources** option under the message to view the exact text snippets the model referenced.

---

## 📂 Project Directory Structure

```
ai-dip/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/
│   │   │   ├── auth.py         # Login, Register, Profile REST API
│   │   │   └── documents.py    # File uploads, history, deletion, RAG query REST API
│   │   ├── config/
│   │   │   └── config.py       # Pydantic Settings configuration validator
│   │   ├── core/
│   │   │   └── exceptions.py   # Global exception handling mapping
│   │   ├── database/
│   │   │   └── session.py      # SQLAlchemy engine configuration
│   │   ├── graphql/
│   │   │   └── schema.py       # Strawberry GraphQL Query & Mutation schema
│   │   ├── middleware/
│   │   │   └── auth.py         # JWT Authorization and role-based checkers
│   │   ├── models/
│   │   │   ├── user.py         # User database entity
│   │   │   └── document.py     # Document metadata entity
│   │   ├── repositories/
│   │   │   ├── user.py         # User database operations
│   │   │   └── document.py     # Document database operations
│   │   ├── schemas/
│   │   │   ├── user.py         # User Pydantic request/response models
│   │   │   └── document.py     # Document Pydantic request/response models
│   │   ├── services/
│   │   │   ├── auth.py         # Bcrypt pass hashing and JWT generators
│   │   │   ├── document.py     # Multi-format parsers, OCR, Cloudinary client
│   │   │   └── ai.py           # Gemini summarizers, splitters, FAISS indexing
│   │   └── main.py             # App startup and mounting configurations
│   ├── tests/                  # Pytest unit tests suites
│   ├── .env                    # Environment keys
│   └── requirements.txt        # Backend dependencies
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ProtectedRoute.jsx  # Security path protector
    │   │   ├── Sidebar.jsx         # Navigation drawer
    │   │   └── Navbar.jsx          # Profile details and logout triggers
    │   ├── features/
    │   │   ├── authSlice.js        # Auth state manager
    │   │   └── documentSlice.js    # Document lists and RAG logs
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx # Page wrapper layout
    │   ├── pages/
    │   │   ├── Login.jsx           # Glassmorphic Sign In view
    │   │   ├── Register.jsx        # Glassmorphic Sign Up view
    │   │   ├── Dashboard.jsx       # Overview cards & upload records
    │   │   ├── Upload.jsx          # Drag & Drop upload container
    │   │   ├── DocumentDetail.jsx  # Side-by-side Summary panel & RAG QA chat window
    │   │   └── Profile.jsx         # Password update forms
    │   ├── services/
    │   │   └── api.js              # Axios connection client
    │   ├── store/
    │   │   └── index.js            # Redux store config
    │   └── index.css               # Design system classes and glass styles
    ├── tailwind.config.js          # Tailwind customization configuration
    └── vite.config.js              # Vite configs with backend reverse proxies
```

---

## ⚡ Setup & Installation

Here is how to get the project running locally:

### 1. Database Setup
Create a PostgreSQL database named `aidip`:
```sql
CREATE DATABASE aidip;
```

### 2. Configure Environment Keys
Add a `.env` file to the `backend/` directory:
```env
DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/aidip"
JWT_SECRET_KEY="supersecretaccesskeyforaidipdev"
JWT_REFRESH_SECRET_KEY="supersecretrefreshkeyforaidipdev"
GEMINI_API_KEY="AIzaSy..." # Your standard Google AI Studio API key
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

### 3. Launch Backend
I set up the app to auto-create PostgreSQL tables on startup to simplify the first launch:
```powershell
cd backend
.venv\Scripts\activate
uvicorn app.main:app --reload
```
*   Interactive Swagger docs are mounted at `http://localhost:8000/docs`
*   The Strawberry GraphQL sandbox is mounted at `http://localhost:8000/graphql`

### 4. Launch Frontend
Installs the packages and starts the Vite development server (which proxy-routes all API/GraphQL requests directly to port 8000):
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## 🧪 Testing

I wrote unit tests validating the JWT auth, RBAC permissions, and file uploads. Run pytest from the `backend/` directory to verify:
```powershell
cd backend
.venv\Scripts\python -m pytest tests/
```
All unit tests should complete successfully.
