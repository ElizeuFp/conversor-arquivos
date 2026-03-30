from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response
from app.services.imagem_service import converter_para_jpg

router = APIRouter()

@router.post("/converter-para-jpg")
async def converter_imagem_para_jpg(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "Envie uma imagem válida")
    conteudo = await file.read()
    try:
        imagem_jpg, nome_arquivo = await converter_para_jpg(conteudo)
    except Exception as e:
        raise HTTPException(500, f"Erro: {str(e)}")
    return Response(content=imagem_jpg, media_type="image/jpeg",
                    headers={"Content-Disposition": f"attachment; filename={nome_arquivo}"})