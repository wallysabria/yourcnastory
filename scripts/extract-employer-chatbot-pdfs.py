"""Refresh text snapshots of the still-linked local Employer PDFs. No network access."""
from pathlib import Path
from pypdf import PdfReader
import hashlib
import json

manifest = Path("content/chatbot/employer-documents.json")
records = json.loads(manifest.read_text(encoding="utf-8"))
for record in records:
    pdf = Path("public" + record["path"])
    reader = PdfReader(pdf)
    if any(field.get("/FT") == "/Tx" and field.get("/V") not in [None, ""]
           for field in (reader.get_fields() or {}).values()):
        raise ValueError("Filled form text needs privacy review before extraction")
    record["sha256"] = hashlib.sha256(pdf.read_bytes()).hexdigest()
    record["pages"] = [page.extract_text() or "" for page in reader.pages]
manifest.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
