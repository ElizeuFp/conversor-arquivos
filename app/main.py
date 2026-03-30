from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from app.routers import imagem, pdf, documento

app = FastAPI(
    title="Conversor de Arquivos",
    description="API para conversão de imagens, extração de texto de PDFs e documentos Word",
    version="1.0.0"
)

# Servir arquivos estáticos (CSS, JS)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Inclui os roteadores da API
app.include_router(imagem.router, prefix="/imagem", tags=["Imagem"])
app.include_router(pdf.router, prefix="/pdf", tags=["PDF"])
app.include_router(documento.router, prefix="/documento", tags=["Documento"])

# Rota que serve a página HTML (interface web)
@app.get("/", response_class=HTMLResponse)
async def pagina_inicial():
    with open("templates/index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)

# Rota JSON com informações da API (opcional)
@app.get("/api")
async def raiz_json():
    return {
        "mensagem": "API Conversor rodando!",
        "endpoints": [
            "POST /imagem/converter-para-jpg",
            "POST /pdf/extrair-texto",
            "POST /documento/extrair-texto-docx"
        ]
    }