from docx import Document
import io
import uuid

async def extrair_texto_docx(conteudo: bytes) -> tuple[str, str]:
    doc = Document(io.BytesIO(conteudo))
    texto = "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
    if not texto:
        raise ValueError("Nenhum texto encontrado")
    nome = f"{uuid.uuid4()}.txt"
    return texto, nome