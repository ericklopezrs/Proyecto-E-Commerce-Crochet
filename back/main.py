# main.py
import os
import re
from contextlib import asynccontextmanager

from fastapi import BackgroundTasks, Depends, FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.requests import HTTPConnection
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from strawberry.fastapi import GraphQLRouter
from jwt_service import decodificar_token
from fastapi import File, UploadFile
from storage_client import MAX_BYTES, guardar_imagen
from models import PedidoModel, ProductoModel, UsuarioModel
from eventos import publicar, publicar_pedido, snapshot_producto
import logging
logger = logging.getLogger("uvicorn.error")

from database import engine, get_db
from mongo import cerrar_mongo, ping_mongo
from schema import schema

from fastapi import HTTPException
from database import AsyncSessionLocal
from models import PedidoModel, ProductoModel
from mercadoPago_client import estado_pedido, obtener_orden, validar_firma
from email_service import enviar_confirmacion_pago
from mcp_server import mcp_app
from factura_xml import RFC_PUBLICO, Receptor, xml_de_pedido
from factura_pdf import generar_pdf




@asynccontextmanager
async def lifespan(app: FastAPI):
    # fail rápido si el .env está mal (antes lo descubrías en el primer request)
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))
    await ping_mongo()       # no hace nada si MONGODB_URI no está en el .env
    yield
    await engine.dispose()   # antes: await pool.close()
    await cerrar_mongo()


@asynccontextmanager
async def lifespan_total(app: FastAPI):
    async with lifespan(app):
        async with mcp_app.lifespan(app):
            yield


async def _usuario_vigente(session: AsyncSession, payload: dict):
    """Confirma en la BD que la cuenta siga activa y usa el rol actual, no el del token."""
    fila = await session.get(UsuarioModel, int(payload["usuario_id"]))
    if fila is None or not fila.activo:
        return None
    return {**payload, "rol": fila.rol}

async def get_context(request: HTTPConnection, session: AsyncSession = Depends(get_db)) -> dict:
    # La sesión vive durante TODA la operación GraphQL (igual que antes)...
    # pero ahora también decodificamos quién anda pidiendo cosas 👀
    # HTTPConnection cubre tanto Request (HTTP) como WebSocket (subscriptions).
    usuario = None
    token_expirado = False

    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.removeprefix("Bearer ")
        payload = decodificar_token(token)
        if payload is None:
            token_expirado = True
        elif payload.get("tipo") == "access":
            usuario = await _usuario_vigente(session, payload)

    return {
        "session": session,
        "usuario": usuario,
        "token_expirado": token_expirado,
    }


graphql_app = GraphQLRouter(schema, context_getter=get_context)

app = FastAPI(lifespan=lifespan_total)
app.include_router(graphql_app, prefix="/graphql")

_secreto = os.getenv("MCP_SECRETO")
app.mount(f"/mcp-{_secreto}" if _secreto else "/ai", mcp_app)

# Orígenes permitidos: local siempre, y el dominio de Netlify vía FRONTEND_URL
origenes = ["http://localhost:5173", "http://localhost:4321"]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    origenes.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/webhooks/mercadopago")
async def webhook_mercadopago(request: Request, background_tasks: BackgroundTasks):
    data_id = request.query_params.get("data.id", "")
    if not validar_firma(
        request.headers.get("x-signature", ""),
        request.headers.get("x-request-id", ""),
        data_id,
    ):
        raise HTTPException(status_code=401, detail="Firma inválida")

    if not data_id:
        cuerpo = await request.json()
        data_id = (cuerpo.get("data") or {}).get("id", "")
    if not data_id:
        return {"ok": True}

    orden = await obtener_orden(data_id)
    nuevo_estado = estado_pedido(orden)
    if nuevo_estado is None:
        return {"ok": True}

    try:
        pedido_id = int(orden["external_reference"])
    except (KeyError, TypeError, ValueError):
        return {"ok": True}

    correo = None
    eventos = []
    async with AsyncSessionLocal() as session:
        async with session.begin():
            pedido = await session.get(PedidoModel, pedido_id, with_for_update=True)
            if pedido is None or pedido.status != "PENDIENTE":
                return {"ok": True}

            pedido.status = nuevo_estado

            # Datos para el correo; se envía DESPUÉS del commit
            if nuevo_estado == "PAGADO" and pedido.usuario:
                correo = {
                    "para": pedido.usuario.email,
                    "nombre": pedido.usuario.nombre,
                    "pedido_id": pedido.id,
                    "lineas": [
                        (d.producto.nombre, d.cantidad, float(d.precio_unitario))
                        for d in pedido.detalles
                    ],
                    "total": float(pedido.total),
                    "direccion": pedido.direccion_envio,
                }

            if nuevo_estado in ("RECHAZADO", "CANCELADO"):
                for detalle in pedido.detalles:
                    producto = await session.get(
                        ProductoModel, detalle.producto_id, with_for_update=True
                    )
                    producto.stock += detalle.cantidad
                    eventos.append(snapshot_producto(producto))

    # Ya con la transacción cerrada: publicamos fuera del bloque
    for ev in eventos:
        publicar(ev)
    await publicar_pedido(pedido_id)

    if correo:
        background_tasks.add_task(enviar_confirmacion_pago, **correo)

    return {"ok": True}

async def _usuario_de_request(request: Request, session: AsyncSession) -> dict:
    """Para las rutas REST: valida el Bearer token y regresa el usuario vigente."""
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Falta el token")

    payload = decodificar_token(auth_header.removeprefix("Bearer "))
    if payload is None or payload.get("tipo") != "access":
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    vigente = await _usuario_vigente(session, payload)
    if vigente is None:
        raise HTTPException(status_code=401, detail="Cuenta no disponible")
    return vigente


@app.post("/admin/upload")
async def subir_imagen_producto(request: Request, archivo: UploadFile = File(...)):
    async with AsyncSessionLocal() as session:
        vigente = await _usuario_de_request(request, session)
    if vigente["rol"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Solo administradores")

    contenido = await archivo.read(MAX_BYTES + 1)
    if len(contenido) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="La imagen no puede pasar de 2 MB")

    try:
        url = await guardar_imagen(contenido)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logger.exception("Falló la subida de imagen a Supabase Storage")
        raise HTTPException(status_code=502, detail="No se pudo guardar la imagen")

    return {"url": url}

# ---------- Facturas ----------
# GET /facturas/15.xml  → el XML (estructura CFDI 4.0)
# GET /facturas/15.pdf  → el PDF, generado a partir de ese mismo XML
# Opcional, para facturar a nombre del cliente:
#   ?rfc=XXXX&nombre=...&cp=44100&regimen=612&uso=G03
# Sin esos datos se factura a "PUBLICO EN GENERAL".
RFC_VALIDO = re.compile(r"^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$")


def _receptor_de_query(request: Request) -> Receptor:
    q = request.query_params
    rfc = (q.get("rfc") or "").strip().upper()
    if not rfc or rfc == RFC_PUBLICO:
        return Receptor()
    if not RFC_VALIDO.match(rfc):
        raise HTTPException(status_code=400, detail="RFC inválido")
    nombre = (q.get("nombre") or "").strip().upper()
    cp = (q.get("cp") or "").strip()
    if not nombre or not re.fullmatch(r"\d{5}", cp):
        raise HTTPException(status_code=400, detail="Para facturar con RFC faltan nombre o código postal")
    return Receptor(
        rfc=rfc,
        nombre=nombre,
        cp=cp,
        regimen=q.get("regimen") or "616",
        uso=q.get("uso") or "G03",
    )


@app.get("/facturas/{pedido_id}.{formato}")
async def descargar_factura(pedido_id: int, formato: str, request: Request):
    if formato not in ("xml", "pdf"):
        raise HTTPException(status_code=404, detail="Formato no soportado")

    async with AsyncSessionLocal() as session:
        usuario = await _usuario_de_request(request, session)
        pedido = await session.get(PedidoModel, pedido_id)

        # 404 también si no es suyo: así no se puede adivinar qué pedidos existen
        es_dueno = pedido is not None and pedido.usuario_id == int(usuario["usuario_id"])
        if pedido is None or not (es_dueno or usuario["rol"] == "ADMIN"):
            raise HTTPException(status_code=404, detail="Pedido no encontrado")
        if pedido.status != "PAGADO":
            raise HTTPException(status_code=409, detail="Solo los pedidos pagados tienen factura")

        xml = xml_de_pedido(pedido, _receptor_de_query(request))

    nombre = f"factura-PC-{pedido_id}.{formato}"
    if formato == "xml":
        contenido, tipo = xml, "application/xml"
    else:
        contenido, tipo = generar_pdf(xml), "application/pdf"
    return Response(
        content=contenido,
        media_type=tipo,
        headers={"Content-Disposition": f'attachment; filename="{nombre}"', "Cache-Control": "no-store"},
    )


# Si la carpeta no existe (por ejemplo, un repo sin imágenes), la crea
# en vez de tronar al arrancara
os.makedirs("uploads", exist_ok=True)


class CachedStaticFiles(StaticFiles):
    async def get_response(self, path, scope):
        response = await super().get_response(path, scope)
        if response.status_code == 200:
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        return response


app.mount("/uploads", CachedStaticFiles(directory="uploads"), name="uploads")