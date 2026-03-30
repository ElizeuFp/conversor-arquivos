from PIL import Image
import io
import uuid

async def converter_para_jpg(conteudo: bytes) -> tuple[bytes, str]:
    img = Image.open(io.BytesIO(conteudo))
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    output = io.BytesIO()
    img.save(output, format="JPEG")
    output.seek(0)
    nome = f"{uuid.uuid4()}.jpg"
    return output.getvalue(), nome