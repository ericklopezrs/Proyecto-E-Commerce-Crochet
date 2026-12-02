# mongo.py
# Conexión a MongoDB (convive con Postgres, no lo reemplaza).
# Usa el cliente async oficial de PyMongo (AsyncMongoClient), que encaja con FastAPI.
import certifi
import os

from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")          # mongodb+srv://usuario:pass@cluster.../  o  mongodb://localhost:27017
MONGODB_DB = os.getenv("MONGODB_DB", "peluches_crochet")

# Si no hay URI, Mongo queda apagado y el resto de la app sigue funcionando igual.
cliente: AsyncMongoClient | None = (
    AsyncMongoClient(
        MONGODB_URI,
        serverSelectionTimeoutMS=30000,  # Atlas gratis a veces tarda en responder
        tlsCAFile=certifi.where(),       # certificados confiables (evita fallos TLS en Linux)
    )
    if MONGODB_URI
    else None
)


def get_mongo():
    """Regresa la base de Mongo (o None si no está configurada).

    Uso:
        db = get_mongo()
        await db["mi_coleccion"].insert_one({...})
    """
    return cliente[MONGODB_DB] if cliente is not None else None


async def ping_mongo() -> None:
    """Falla rápido al arrancar si la URI está mal (igual que el SELECT 1 de Postgres)."""
    if cliente is not None:
        await cliente.admin.command("ping")


async def cerrar_mongo() -> None:
    if cliente is not None:
        await cliente.close()
