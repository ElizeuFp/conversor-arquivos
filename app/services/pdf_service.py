from PyPDF2 import PdfReader
import io
import uuid

async def extrair_texto_pdf(conteudo: bytes) -> tuple[str, str]:
    reader = PdfReader(io.BytesIO(conteudo))
    texto = ""
    for pagina in reader.pages:
        texto += pagina.extract_text() or "" + "\n"
    if not texto.strip():
        raise ValueError("Nenhum texto encontrado")
    nome = f"{uuid.uuid4()}.txt"
    return texto, nome