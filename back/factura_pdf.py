# factura_pdf.py
# Convierte el XML de la factura (factura_xml.py) en un PDF.
# El PDF NO lee la base de datos: todo lo que muestra sale del XML,
# igual que la "representación impresa" de un CFDI real.
import io
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
from decimal import Decimal

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from factura_xml import NS_CFDI

NS = {"cfdi": NS_CFDI}

REGIMENES = {
    "601": "General de Ley Personas Morales",
    "605": "Sueldos y Salarios",
    "612": "Personas Físicas con Actividades Empresariales",
    "616": "Sin obligaciones fiscales",
    "626": "Régimen Simplificado de Confianza",
}
USOS = {"G01": "Adquisición de mercancías", "G03": "Gastos en general", "S01": "Sin efectos fiscales"}
FORMAS = {"01": "Efectivo", "03": "Transferencia", "04": "Tarjeta de crédito", "28": "Tarjeta de débito"}
METODOS = {"PUE": "Pago en una sola exhibición", "PPD": "Pago en parcialidades o diferido"}


def _dinero(valor: str) -> str:
    return f"${Decimal(valor):,.2f}"


def _dinero_unitario(valor: str) -> str:
    """El valor unitario puede traer hasta 6 decimales: se muestran los que importan."""
    d = Decimal(valor).normalize()
    decimales = max(2, -d.as_tuple().exponent)
    return f"${d:,.{decimales}f}"


def _con_nombre(clave: str, catalogo: dict) -> str:
    return f"{clave} - {catalogo[clave]}" if clave in catalogo else clave


def leer_xml(xml: bytes) -> dict:
    """Saca del XML los datos que se imprimen."""
    raiz = ET.fromstring(xml)
    emisor = raiz.find("cfdi:Emisor", NS).attrib
    receptor = raiz.find("cfdi:Receptor", NS).attrib
    conceptos = []
    for c in raiz.findall("cfdi:Conceptos/cfdi:Concepto", NS):
        traslado = c.find("cfdi:Impuestos/cfdi:Traslados/cfdi:Traslado", NS)
        conceptos.append({**c.attrib, "IVA": traslado.get("Importe") if traslado is not None else "0"})
    impuestos = raiz.find("cfdi:Impuestos", NS)
    return {
        "comprobante": raiz.attrib,
        "emisor": emisor,
        "receptor": receptor,
        "conceptos": conceptos,
        "iva": impuestos.get("TotalImpuestosTrasladados", "0") if impuestos is not None else "0",
    }


def generar_pdf(xml: bytes) -> bytes:
    d = leer_xml(xml)
    comp, emisor, receptor = d["comprobante"], d["emisor"], d["receptor"]

    estilos = getSampleStyleSheet()
    normal = estilos["Normal"]
    normal.fontSize = 9
    normal.leading = 12
    derecha = ParagraphStyle("derecha", parent=normal, alignment=2)
    titulo = estilos["Title"]
    titulo.alignment = 0  # izquierda

    linea = colors.black
    base_tabla = [
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=16 * mm,
        title=f"Factura {comp.get('Serie', '')}-{comp.get('Folio', '')}",
    )
    p = lambda texto: Paragraph(texto, normal)
    hist = []

    # ---------- Encabezado ----------
    hist.append(Paragraph("Peluches Crochet", titulo))
    hist.append(Table(
        [
            [p(f"<b>Factura</b> {comp.get('Serie', '')}-{comp.get('Folio', '')}"), p(f"<b>Fecha:</b> {comp['Fecha'].replace('T', ' ')}")],
            [p(f"<b>Tipo:</b> I - Ingreso &nbsp; <b>Versión:</b> {comp['Version']}"), p(f"<b>Lugar de expedición:</b> {comp['LugarExpedicion']}")],
        ],
        colWidths=["50%", "50%"],
        style=base_tabla,
    ))
    hist.append(Spacer(1, 6 * mm))

    # ---------- Emisor y receptor ----------
    hist.append(Table(
        [
            [p("<b>Emisor</b>"), p("<b>Receptor</b>")],
            [
                p(f"{escape(emisor['Nombre'])}<br/>RFC: {emisor['Rfc']}<br/>Régimen: {_con_nombre(emisor['RegimenFiscal'], REGIMENES)}"),
                p(
                    f"{escape(receptor['Nombre'])}<br/>RFC: {receptor['Rfc']}<br/>"
                    f"Régimen: {_con_nombre(receptor['RegimenFiscalReceptor'], REGIMENES)}<br/>"
                    f"C.P.: {receptor['DomicilioFiscalReceptor']} &nbsp; Uso: {_con_nombre(receptor['UsoCFDI'], USOS)}"
                ),
            ],
        ],
        colWidths=["50%", "50%"],
        style=base_tabla + [("BOX", (0, 0), (-1, -1), 0.5, linea), ("INNERGRID", (0, 0), (-1, -1), 0.5, linea)],
    ))
    hist.append(Spacer(1, 6 * mm))

    # ---------- Conceptos ----------
    filas = [[p("<b>Cant.</b>"), p("<b>Clave</b>"), p("<b>Descripción</b>"), Paragraph("<b>Valor unit.</b>", derecha), Paragraph("<b>Importe</b>", derecha)]]
    for c in d["conceptos"]:
        filas.append([
            p(c["Cantidad"]),
            p(f"{c['ClaveProdServ']}<br/>{c['ClaveUnidad']}"),
            p(escape(c["Descripcion"])),
            Paragraph(_dinero_unitario(c["ValorUnitario"]), derecha),
            Paragraph(_dinero(c["Importe"]), derecha),
        ])
    hist.append(Table(
        filas,
        colWidths=[14 * mm, 22 * mm, None, 28 * mm, 28 * mm],
        repeatRows=1,
        style=base_tabla + [
            ("LINEBELOW", (0, 0), (-1, 0), 0.8, linea),
            ("LINEBELOW", (0, -1), (-1, -1), 0.5, linea),
        ],
    ))
    hist.append(Spacer(1, 4 * mm))

    # ---------- Totales ----------
    hist.append(Table(
        [
            ["Subtotal", _dinero(comp["SubTotal"])],
            ["IVA 16 %", _dinero(d["iva"])],
            ["Total", _dinero(comp["Total"])],
        ],
        colWidths=[30 * mm, 30 * mm],
        hAlign="RIGHT",
        style=base_tabla + [
            ("ALIGN", (1, 0), (1, -1), "RIGHT"),
            ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
            ("LINEABOVE", (0, -1), (-1, -1), 0.8, linea),
        ],
    ))
    hist.append(Spacer(1, 6 * mm))

    # ---------- Pago y leyenda ----------
    hist.append(p(
        f"<b>Forma de pago:</b> {_con_nombre(comp.get('FormaPago', ''), FORMAS)} &nbsp; "
        f"<b>Método de pago:</b> {_con_nombre(comp.get('MetodoPago', ''), METODOS)} &nbsp; "
        f"<b>Moneda:</b> {comp.get('Moneda', 'MXN')}"
    ))
    hist.append(Spacer(1, 4 * mm))
    hist.append(p(
        "Este documento es una representación impresa de un CFDI 4.0 generado con fines académicos. "
        "No contiene sello digital ni timbre fiscal, por lo que no tiene validez ante el SAT."
    ))

    doc.build(hist)
    return buffer.getvalue()
