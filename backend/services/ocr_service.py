"""
OCR Service — abstracts Google Vision API and PaddleOCR.

Toggle via USE_GOOGLE_VISION env variable.
  true  → Google Cloud Vision API (requires GOOGLE_CLOUD_CREDENTIALS)
  false → PaddleOCR (free, local, no API key needed)
"""

import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

USE_GOOGLE_VISION = os.getenv("USE_GOOGLE_VISION", "false").lower() == "true"


class OCRService:
    def extract_text(self, file_path: str) -> str:
        """
        Extract plain text from a PDF or image file.
        Returns the full extracted text as a single string.
        """
        path = Path(file_path)
        suffix = path.suffix.lower()

        if USE_GOOGLE_VISION:
            return self._extract_google_vision(file_path, suffix)
        else:
            return self._extract_paddle(file_path, suffix)

    # ------------------------------------------------------------------ #
    # Google Vision                                                        #
    # ------------------------------------------------------------------ #
    def _extract_google_vision(self, file_path: str, suffix: str) -> str:
        try:
            from google.cloud import vision
            import io

            creds_path = os.getenv("GOOGLE_CLOUD_CREDENTIALS", "./service-account.json")
            os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path

            client = vision.ImageAnnotatorClient()

            with open(file_path, "rb") as f:
                content = f.read()

            if suffix == ".pdf":
                # For PDFs, use document text detection via inline config
                from google.cloud.vision_v1 import types as vtypes
                input_config = vtypes.InputConfig(
                    content=content,
                    mime_type="application/pdf",
                )
                feature = vtypes.Feature(
                    type_=vision.Feature.Type.DOCUMENT_TEXT_DETECTION
                )
                request = vtypes.AnnotateFileRequest(
                    input_config=input_config,
                    features=[feature],
                )
                response = client.annotate_file(request)
                texts = []
                for page_resp in response.responses:
                    if page_resp.full_text_annotation.text:
                        texts.append(page_resp.full_text_annotation.text)
                return "\n".join(texts)
            else:
                image = vision.Image(content=content)
                response = client.text_detection(image=image)
                if response.text_annotations:
                    return response.text_annotations[0].description
                return ""
        except Exception as e:
            print(f"[OCR] Google Vision failed: {e}. Falling back to PaddleOCR.")
            return self._extract_paddle(file_path, suffix)

    # ------------------------------------------------------------------ #
    # PaddleOCR                                                           #
    # ------------------------------------------------------------------ #
    def _extract_paddle(self, file_path: str, suffix: str) -> str:
        try:
            if suffix == ".pdf":
                return self._pdf_to_text_paddle(file_path)
            else:
                return self._image_to_text_paddle(file_path)
        except Exception as e:
            raise RuntimeError(f"OCR extraction failed: {e}") from e

    def _image_to_text_paddle(self, file_path: str) -> str:
        from paddleocr import PaddleOCR
        ocr = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
        result = ocr.ocr(file_path, cls=True)
        lines = []
        if result and result[0]:
            for line in result[0]:
                if line and len(line) > 1:
                    lines.append(line[1][0])
        return "\n".join(lines)

    def _pdf_to_text_paddle(self, file_path: str) -> str:
        """Convert each PDF page to text using native extraction or fallback to image OCR."""
        try:
            import fitz  # PyMuPDF
            import tempfile
            import os
            
            doc = fitz.open(file_path)
            all_text = []

            # First, try native text extraction
            for page in doc:
                text = page.get_text()
                if text and text.strip():
                    all_text.append(text)
            
            full_text = "\n\n--- Page Break ---\n\n".join(all_text)
            if len(full_text.strip()) > 20:
                doc.close()
                return full_text
                
            # If native extraction fails (e.g. scanned PDF), fallback to OCR
            all_text = []
            for page_num in range(len(doc)):
                page = doc[page_num]
                mat = fitz.Matrix(2, 2)  # 2x zoom for better OCR
                pix = page.get_pixmap(matrix=mat)

                # Create temp file, but close it so Windows allows other processes to write
                with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
                    tmp_path = tmp.name
                
                pix.save(tmp_path)

                text = self._image_to_text_paddle(tmp_path)
                all_text.append(text)
                os.unlink(tmp_path)

            doc.close()
            return "\n\n--- Page Break ---\n\n".join(all_text)
        except ImportError:
            raise RuntimeError(
                "PDF extraction requires PyMuPDF. Install with: pip install pymupdf"
            )


# Module-level singleton
ocr_service = OCRService()
