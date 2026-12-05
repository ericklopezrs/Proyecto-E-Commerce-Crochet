# Peluches Crochet — PWA instalable (P3-3)

Tienda en línea de peluches tejidos a mano.

## Cómo probarla

1. **Prende el backend en Render:** entra a https://proyecto-e-commerce-crochet.onrender.com/ y espera a que cargue (en el plan gratuito puede tardar un minuto en despertar).
2. **Entra a la tienda:** abre https://proyecto-e-commerce-crochet.vercel.app/



## CI (GitHub Actions)

`.github/workflows/ci.yml` corre en cada push y pull request:

- **back**: instala `requirements.txt`, revisa errores con ruff y corre `pytest` (carpeta `back/tests`).
- **front**: `npm ci`, revisa que `es.json` y `en.json` tengan las mismas claves y compila con `npm run build`.

Para que el CD espere al CI: en Render, *Settings → Auto-Deploy → After CI Checks Pass*; en Vercel, *Settings → Deployment Checks* con los checks `back` y `front`.

Correr las pruebas en local:

```bash
cd back
pip install -r requirements.txt -r requirements-dev.txt
pytest -v
```

## Facturas (XML + PDF)

Los pedidos **pagados** tienen factura en *Mis pedidos* (y en el panel de admin):

- `GET /facturas/{id}.xml` → XML con la estructura de un CFDI 4.0 (`back/factura_xml.py`).
- `GET /facturas/{id}.pdf` → PDF generado leyendo ese XML (`back/factura_pdf.py`, con reportlab).

Piden el token (`Authorization: Bearer ...`); solo el dueño del pedido o un admin la pueden bajar. Por defecto se factura a *PUBLICO EN GENERAL*; para facturar con RFC: `?rfc=...&nombre=...&cp=...&regimen=612&uso=G03`.

Es una factura de práctica: no lleva sello ni timbre del SAT.
