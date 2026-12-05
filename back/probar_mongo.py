# probar_mongo.py — corre:  python probar_mongo.py
import asyncio

from mongo import MONGODB_DB, cerrar_mongo, get_mongo, ping_mongo


async def main():
    db = get_mongo()
    if db is None:
        print("FALTA MONGODB_URI en el .env")
        return
    try:
        await ping_mongo()
        print(f"CONECTÓ a MongoDB, base '{MONGODB_DB}'")
        r = await db["pruebas"].insert_one({"mensaje": "hola desde peluches 🧶"})
        doc = await db["pruebas"].find_one({"_id": r.inserted_id})
        print("Insertó y leyó:", doc)
        await db["pruebas"].delete_one({"_id": r.inserted_id})
    except Exception as e:
        print("FALLÓ ->", type(e).__name__, e)
    finally:
        await cerrar_mongo()


asyncio.run(main())
