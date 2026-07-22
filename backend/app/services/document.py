import os
import io
import docx
import openpyxl
import pdfplumber
import pytesseract
from PIL import Image
import cloudinary
import cloudinary.uploader
from fastapi import UploadFile, HTTPException, status

from app.config.config import settings

# Configure Cloudinary
if settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY and settings.CLOUDINARY_API_SECRET:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True
    )

# Set Tesseract executable path if it exists
if os.path.exists(settings.TESSERACT_CMD):
    pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD

class DocumentService:
    @staticmethod
    def upload_to_cloudinary(file_bytes: bytes, filename: str) -> dict:
        """
        Uploads file bytes to Cloudinary.
        """
        if not settings.CLOUDINARY_CLOUD_NAME:
            # Mock upload if Cloudinary is not configured (e.g. for local testing)
            import uuid
            mock_id = f"mock_{uuid.uuid4().hex}"
            return {
                "url": f"https://res.cloudinary.com/mock/raw/upload/{mock_id}/{filename}",
                "public_id": mock_id
            }
        try:
            # Use raw upload for documents
            result = cloudinary.uploader.upload(
                io.BytesIO(file_bytes),
                resource_type="raw",
                public_id=f"aidip/{filename}_{os.urandom(4).hex()}"
            )
            return {
                "url": result.get("secure_url"),
                "public_id": result.get("public_id")
            }
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Cloudinary upload failed: {str(e)}"
            )

    @staticmethod
    def delete_from_cloudinary(public_id: str) -> bool:
        """
        Deletes file from Cloudinary.
        """
        if not settings.CLOUDINARY_CLOUD_NAME or public_id.startswith("mock_"):
            return True
        try:
            result = cloudinary.uploader.destroy(public_id, resource_type="raw")
            return result.get("result") == "ok"
        except Exception:
            return False

    def extract_text(self, file_bytes: bytes, filename: str) -> str:
        """
        Detects file extension and extracts content.
        Supports: PDF, DOCX, XLSX
        """
        ext = filename.split(".")[-1].lower()
        if ext == "pdf":
            return self._extract_pdf(file_bytes)
        elif ext in ["docx", "doc"]:
            return self._extract_docx(file_bytes)
        elif ext in ["xlsx", "xls"]:
            return self._extract_xlsx(file_bytes)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format: {ext}"
            )

    def _extract_pdf(self, file_bytes: bytes) -> str:
        text_content = []
        is_scanned = True
        
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text and len(text.strip()) > 50:
                        is_scanned = False
                        text_content.append(text)
                    else:
                        # Attempt OCR on the page
                        try:
                            # Render page to image using pdfplumber built-in page image exporter
                            im = page.to_image(resolution=150)
                            pil_img = im.original # Get raw PIL image
                            ocr_text = pytesseract.image_to_string(pil_img)
                            if ocr_text:
                                text_content.append(ocr_text)
                        except Exception as ocr_err:
                            # If Tesseract is not installed or fails, skip OCR
                            continue
            
            extracted_text = "\n".join(text_content).strip()
            if not extracted_text:
                raise ValueError("No text could be extracted from this PDF (either scanned or corrupt).")
            return extracted_text
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to parse PDF document: {str(e)}"
            )

    def _extract_docx(self, file_bytes: bytes) -> str:
        try:
            doc = docx.Document(io.BytesIO(file_bytes))
            text = []
            for paragraph in doc.paragraphs:
                text.append(paragraph.text)
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text for cell in row.cells]
                    text.append(" | ".join(row_text))
            return "\n".join(text).strip()
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to parse DOCX document: {str(e)}"
            )

    def _extract_xlsx(self, file_bytes: bytes) -> str:
        try:
            wb = openpyxl.load_workbook(io.BytesIO(file_bytes), read_only=True, data_only=True)
            text = []
            for sheet_name in wb.sheetnames:
                sheet = wb[sheet_name]
                text.append(f"--- Sheet: {sheet_name} ---")
                for row in sheet.iter_rows(values_only=True):
                    row_str = " | ".join([str(cell) for cell in row if cell is not None])
                    if row_str.strip():
                        text.append(row_str)
            return "\n".join(text).strip()
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to parse Excel document: {str(e)}"
            )
