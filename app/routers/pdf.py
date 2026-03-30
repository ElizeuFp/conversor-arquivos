from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response
from app.services.pdf_service import extrair_texto_pdf

router = APIRouter()

@router.post("/extrair-texto")
async def extrair_texto_do_pdf(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(400, "Envie um PDF")
    conteudo = await file.read()
    try:
        texto, nome = await extrair_texto_pdf(conteudo)
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Erro: {str(e)}")
    return Response(content=texto.encode("utf-8"), media_type="text/plain",
                    headers={"Content-Disposition": f"attachment; filename={nome}"})