# factura_xml.py
# Arma el XML de la factura con la estructura de un CFDI 4.0 del SAT.
#
# OJO: es una factura de PRÁCTICA. No lleva sello digital, certificado ni
# timbre fiscal (eso solo lo da un PAC con el CSD real del emisor), así que
# no tiene validez ante el SAT. La estructura y los cálculos sí son los del CFDI.
#
# Los precios de la tienda YA incluyen IVA: aquí se separan base e impuesto.
import os
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from datetime import datetime
from decimal import ROUND_HALF_UP, Decimal
from zoneinfo import ZoneInfo

NS_CFDI = "http://www.sat.gob.mx/cfd/4"
NS_XSI = "http://www.w3.org/2001/XMLSchema-instance"
ESQUEMA = "http://www.sat.gob.mx/cfd/4 http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd"

ET.register_namespace("cfdi", NS_CFDI)
ET.register_namespace("xsi", NS_XSI)

TASA_IVA = Decimal("0.16")
DOS = Decimal("0.01")
SEIS = Decimal("0.000001")
ZONA = ZoneInfo("America/Mexico_City")

# Claves de los catálogos del SAT que usa la tienda
CLAVE_PROD_SERV = "60141000"   # Juguetes
CLAVE_UNIDAD = "H87"           # Pieza
FORMA_PAGO = "04"              # Tarjeta de crédito (Mercado Pago)
METODO_PAGO = "PUE"            # Pago en una sola exhibición

# Receptor por defecto: público en general (RFC genérico del SAT)
RFC_PUBLICO = "XAXX010101000"


@dataclass
class Emisor:
    rfc: str
    nombre: str
    regimen: str
    cp: str


@dataclass
class Receptor:
    rfc: str = RFC_PUBLICO
    nombre: str = "PUBLICO EN GENERAL"
    regimen: str = "616"       # Sin obligaciones fiscales
    cp: str = ""               # vacío = mismo CP del emisor (regla del SAT para público en general)
    uso: str = "S01"           # Sin efectos fiscales


def emisor_desde_env() -> Emisor:
    """Datos de la tienda. Los valores por defecto son los de prueba del SAT."""
    return Emisor(
        rfc=os.getenv("FACTURA_RFC", "EKU9003173C9"),
        nombre=os.getenv("FACTURA_NOMBRE", "ESCUELA KEMPER URGATE"),
        regimen=os.getenv("FACTURA_REGIMEN", "601"),
        cp=os.getenv("FACTURA_CP", "42501"),
    )


def _q(valor: Decimal, exp: Decimal = DOS) -> Decimal:
    return valor.quantize(exp, rounding=ROUND_HALF_UP)


def _fmt(valor: Decimal, exp: Decimal = DOS) -> str:
    return str(_q(valor, exp))


def calcular_conceptos(lineas: list[dict]) -> tuple[list[dict], Decimal, Decimal, Decimal]:
    """Separa base e IVA de cada línea.

    lineas: [{"descripcion", "cantidad", "precio_unitario"}]  (precio CON IVA)
    Regresa (conceptos, subtotal, iva, total). El total es exactamente lo que se cobró.
    """
    conceptos = []
    subtotal = iva_total = Decimal("0")
    for l in lineas:
        cantidad = int(l["cantidad"])
        con_iva = _q(Decimal(str(l["precio_unitario"])) * cantidad)
        importe = _q(con_iva / (1 + TASA_IVA))   # base sin IVA
        iva = con_iva - importe                  # así base + IVA = lo cobrado, sin centavos perdidos
        conceptos.append({
            "descripcion": l["descripcion"],
            "cantidad": cantidad,
            "valor_unitario": _q(importe / cantidad, SEIS),
            "importe": importe,
            "iva": iva,
        })
        subtotal += importe
        iva_total += iva
    return conceptos, subtotal, iva_total, subtotal + iva_total


def generar_xml(
    *,
    folio: int,
    fecha: datetime,
    lineas: list[dict],
    emisor: Emisor | None = None,
    receptor: Receptor | None = None,
    serie: str = "PC",
) -> bytes:
    """Regresa el XML (bytes UTF-8) de la factura del pedido."""
    emisor = emisor or emisor_desde_env()
    receptor = receptor or Receptor()
    conceptos, subtotal, iva, total = calcular_conceptos(lineas)

    # El SAT pide la hora local, sin zona: 2026-12-05T13:06:00
    if fecha.tzinfo is not None:
        fecha = fecha.astimezone(ZONA)
    fecha_txt = fecha.replace(tzinfo=None, microsecond=0).isoformat()

    c = lambda tag: f"{{{NS_CFDI}}}{tag}"

    raiz = ET.Element(c("Comprobante"), {
        f"{{{NS_XSI}}}schemaLocation": ESQUEMA,
        "Version": "4.0",
        "Serie": serie,
        "Folio": str(folio),
        "Fecha": fecha_txt,
        "FormaPago": FORMA_PAGO,
        "SubTotal": _fmt(subtotal),
        "Moneda": "MXN",
        "Total": _fmt(total),
        "TipoDeComprobante": "I",       # Ingreso
        "Exportacion": "01",            # No aplica
        "MetodoPago": METODO_PAGO,
        "LugarExpedicion": emisor.cp,
    })

    if receptor.rfc == RFC_PUBLICO:
        # Factura global a público en general: el SAT pide este nodo
        ET.SubElement(raiz, c("InformacionGlobal"), {
            "Periodicidad": "01",       # Diario
            "Meses": f"{fecha.month:02d}",
            "Año": str(fecha.year),
        })

    ET.SubElement(raiz, c("Emisor"), {
        "Rfc": emisor.rfc,
        "Nombre": emisor.nombre,
        "RegimenFiscal": emisor.regimen,
    })
    ET.SubElement(raiz, c("Receptor"), {
        "Rfc": receptor.rfc,
        "Nombre": receptor.nombre,
        "DomicilioFiscalReceptor": receptor.cp or emisor.cp,
        "RegimenFiscalReceptor": receptor.regimen,
        "UsoCFDI": receptor.uso,
    })

    nodo_conceptos = ET.SubElement(raiz, c("Conceptos"))
    for con in conceptos:
        nodo = ET.SubElement(nodo_conceptos, c("Concepto"), {
            "ClaveProdServ": CLAVE_PROD_SERV,
            "Cantidad": str(con["cantidad"]),
            "ClaveUnidad": CLAVE_UNIDAD,
            "Unidad": "Pieza",
            "Descripcion": con["descripcion"],
            "ValorUnitario": _fmt(con["valor_unitario"], SEIS),
            "Importe": _fmt(con["importe"]),
            "ObjetoImp": "02",          # Sí objeto de impuesto
        })
        traslados = ET.SubElement(ET.SubElement(nodo, c("Impuestos")), c("Traslados"))
        ET.SubElement(traslados, c("Traslado"), {
            "Base": _fmt(con["importe"]),
            "Impuesto": "002",          # IVA
            "TipoFactor": "Tasa",
            "TasaOCuota": "0.160000",
            "Importe": _fmt(con["iva"]),
        })

    impuestos = ET.SubElement(raiz, c("Impuestos"), {"TotalImpuestosTrasladados": _fmt(iva)})
    ET.SubElement(ET.SubElement(impuestos, c("Traslados")), c("Traslado"), {
        "Base": _fmt(subtotal),
        "Impuesto": "002",
        "TipoFactor": "Tasa",
        "TasaOCuota": "0.160000",
        "Importe": _fmt(iva),
    })

    ET.indent(raiz)
    return ET.tostring(raiz, encoding="UTF-8", xml_declaration=True)


def xml_de_pedido(pedido, receptor: Receptor | None = None) -> bytes:
    """Atajo: arma la factura a partir de un PedidoModel (con detalles cargados)."""
    lineas = [
        {
            "descripcion": d.producto.nombre if d.producto else f"Producto {d.producto_id}",
            "cantidad": d.cantidad,
            "precio_unitario": d.precio_unitario,
        }
        for d in pedido.detalles
    ]
    return generar_xml(
        folio=pedido.id,
        fecha=pedido.fecha_pago or pedido.fecha,
        lineas=lineas,
        receptor=receptor,
    )
