import os
import shutil
from typing import List, Tuple, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import (GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI,)
from langchain_community.vectorstores import FAISS
from app.config.config import settings

class AIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.indices_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "faiss")
        os.makedirs(self.indices_dir, exist_ok=True)

    def _get_embeddings_model(self) -> GoogleGenerativeAIEmbeddings:
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is not configured in environment variables.")
        return GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=self.api_key
        )

    def _get_llm_model(self, temperature: float = 0.2) -> ChatGoogleGenerativeAI:
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is not configured in environment variables.")
        return ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=self.api_key,
            temperature=temperature
        )

    def generate_summary_and_key_points(self, text: str) -> Tuple[str, List[str]]:
        """
        Sends document text to Gemini to generate a professional summary and key bullet points.
        """
        if not text or len(text.strip()) == 0:
            return "No text available to summarize.", []

        # If API key is missing, return mock summary
        if not self.api_key:
            return (
                "GEMINI_API_KEY is missing. This is a placeholder summary of the document because the Google Gemini API key is not configured.",
                ["Key Point 1: Please configure GEMINI_API_KEY in your backend .env file.", "Key Point 2: RAG features will be fully functional once the key is provided."]
            )

        try:
            # We construct a prompt for Gemini
            llm = self._get_llm_model(temperature=0.3)
            
            prompt = (
                "You are an expert document analysis AI. Analyze the following document text and provide:\n"
                "1. A comprehensive summary of the document (2-4 paragraphs).\n"
                "2. A list of key points / takeaways (5-10 bullet points).\n"
                "Separate the two sections clearly with '---KEYPOINTS_START---' delimiter. Keep key points as raw lines of text.\n\n"
                f"Document text:\n{text[:40000]}" # Truncate to stay within prompt token safety margin
            )
            
            response = llm.invoke(prompt)
            content = response.content if hasattr(response, 'content') else str(response)
            
            if "---KEYPOINTS_START---" in content:
                parts = content.split("---KEYPOINTS_START---")
                summary = parts[0].strip()
                key_points_raw = parts[1].strip().split("\n")
                # Filter out empty lines and bullet symbols
                key_points = [
                    kp.strip(" *-•\t").strip()
                    for kp in key_points_raw
                    if kp.strip()
                ]
            else:
                summary = content
                key_points = [
                    "Key takeaways extracted successfully. Read the summary for full context."
                ]
            return summary, key_points
        except Exception as e:
            return f"Error generating summary: {str(e)}", ["Error extracting key points."]

    def create_vector_store(self, doc_id: str, text: str) -> bool:
        """
        Chunks the document text and builds a local FAISS index on disk.
        """
        if not text or len(text.strip()) == 0:
            return False

        if not self.api_key:
            # If no API key, skip vector store creation and log it
            return False

        try:
            # Clean directory if already exists
            doc_index_path = os.path.join(self.indices_dir, doc_id)
            if os.path.exists(doc_index_path):
                shutil.rmtree(doc_index_path)

            # Chunk document text
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=1000,
                chunk_overlap=200
            )
            chunks = text_splitter.split_text(text)
            if not chunks:
                return False

            # Create metadata for each chunk
            metadatas = [{"source": f"chunk_{i}"} for i in range(len(chunks))]

            # Build FAISS vector store
            embeddings = self._get_embeddings_model()
            db = FAISS.from_texts(
                texts=chunks,
                embedding=embeddings,
                metadatas=metadatas
            )
            
            # Save index to disk locally
            db.save_local(doc_index_path)
            return True
        except Exception as e:
            # Log error internally or print
            print(f"Error building FAISS index for {doc_id}: {str(e)}")
            return False

    def query_document(self, doc_id: str, query: str) -> Dict[str, Any]:
        """
        Executes a RAG query:
        1. Loads the document's FAISS index.
        2. Retrieves the top-3 matching chunks.
        3. Formulates a response using Gemini.
        """
        if not self.api_key:
            return {
                "answer": "GEMINI_API_KEY is not configured. Please set the Google Gemini API Key to enable RAG Q&A.",
                "sources": []
            }

        doc_index_path = os.path.join(self.indices_dir, doc_id)
        if not os.path.exists(doc_index_path):
            return {
                "answer": "No searchable index found for this document. It might have been uploaded without an API key configured.",
                "sources": []
            }

        try:
            # Load FAISS index
            embeddings = self._get_embeddings_model()
            # Allow dangerous deserialization because the indices are stored locally and fully controlled by the app
            db = FAISS.load_local(doc_index_path, embeddings, allow_dangerous_deserialization=True)

            # Retrieve top 4 matching chunks
            docs_and_scores = db.similarity_search_with_score(query, k=4)
            retrieved_chunks = [doc.page_content for doc, _ in docs_and_scores]
            
            if not retrieved_chunks:
                return {
                    "answer": "I couldn't find any relevant sections in the document matching your query.",
                    "sources": []
                }

            context = "\n\n---\n\n".join(retrieved_chunks)

            # Invoke Gemini LLM for answering
            llm = self._get_llm_model(temperature=0.2)
            prompt = (
                "You are an expert document assistant. Answer the user's question using only the document context provided below.\n"
                "If the context does not contain enough information to answer, state that clearly and do not hallucinate.\n\n"
                f"--- CONTEXT ---\n{context}\n\n"
                f"--- QUESTION ---\n{query}\n\n"
                "Answer:"
            )

            response = llm.invoke(prompt)
            answer = response.content if hasattr(response, 'content') else str(response)

            return {
                "answer": answer.strip(),
                "sources": retrieved_chunks
            }
        except Exception as e:
            return {
                "answer": f"Error running RAG query: {str(e)}",
                "sources": []
            }

    def delete_vector_store(self, doc_id: str) -> bool:
        """
        Removes the local FAISS index directory for the deleted document.
        """
        doc_index_path = os.path.join(self.indices_dir, doc_id)
        if os.path.exists(doc_index_path):
            try:
                shutil.rmtree(doc_index_path)
                return True
            except Exception:
                return False
        return True
