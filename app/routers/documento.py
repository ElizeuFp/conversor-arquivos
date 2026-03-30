from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response
from app.services.documento_service import extrair_texto_docx

router = APIRouter()

@router.post("/extrair-texto-docx")
async def extrair_texto_do_word(file: UploadFile = File(...)):
    if not file.filename.endswith(".docx"):
        raise HTTPException(400, "Envie um arquivo .docx")
    conteudo = await file.read()
    try:
        texto, nome = await extrair_texto_docx(conteudo)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Erro: {str(e)}")
    return Response(content=texto.encode("utf-8"), media_type="text/plain",
                    headers={"Content-Disposition": f"attachment; filename={nome}"})