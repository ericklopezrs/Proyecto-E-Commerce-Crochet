# Pruebas rápidas de la API sin base de datos: solo revisan que la app
# arranque y que las rutas de facturas pidan sesión.
import pytest
from fastapi.testclient import TestClient

from main import app

# Sin "with": no corre el lifespan, así que no intenta conectarse a Postgres
cliente = TestClient(app)


def test_factura_sin_token_da_401():
    r = cliente.get("/facturas/1.pdf")
    assert r.status_code == 401


def test_factura_con_token_falso_da_401():
    r = cliente.get("/facturas/1.xml", headers={"Authorization": "Bearer no-es-un-jwt"})
    assert r.status_code == 401


@pytest.mark.parametrize("formato", ["txt", "html"])
def test_formato_no_soportado_da_404(formato):
    r = cliente.get(f"/facturas/1.{formato}")
    assert r.status_code == 404
