# Pruebas de la factura: cálculos, estructura del XML y PDF.
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from decimal import Decimal
from types import SimpleNamespace

from factura_pdf import generar_pdf, leer_xml
from factura_xml import NS_CFDI, Receptor, calcular_conceptos, generar_xml, xml_de_pedido

NS = {"cfdi": NS_CFDI}

LINEAS = [
    {"descripcion": "Gatito amigurumi", "cantidad": 2, "precio_unitario": "350.00"},
    {"descripcion": "Anime & Video Games", "cantidad": 1, "precio_unitario": "499.99"},
]


def _xml(**extra):
    return generar_xml(folio=7, fecha=datetime(2026, 12, 5, 13, 6), lineas=LINEAS, **extra)


def test_total_es_lo_que_se_cobro():
    _, subtotal, iva, total = calcular_conceptos(LINEAS)
    assert total == Decimal("1199.99")          # 2 × 350 + 499.99
    assert subtotal + iva == total


def test_iva_es_16_por_ciento_de_la_base():
    conceptos, *_ = calcular_conceptos(LINEAS)
    for c in conceptos:
        # El SAT permite diferencias de redondeo de centavos
        assert abs(c["importe"] * Decimal("0.16") - c["iva"]) <= Decimal("0.01")


def test_xml_tiene_estructura_cfdi_40():
    raiz = ET.fromstring(_xml())
    assert raiz.tag == f"{{{NS_CFDI}}}Comprobante"
    assert raiz.get("Version") == "4.0"
    assert raiz.get("Folio") == "7"
    assert raiz.get("Total") == "1199.99"
    assert raiz.find("cfdi:Emisor", NS) is not None
    assert raiz.find("cfdi:Receptor", NS).get("Rfc") == "XAXX010101000"
    assert len(raiz.findall("cfdi:Conceptos/cfdi:Concepto", NS)) == 2


def test_suma_de_conceptos_cuadra_con_subtotal():
    raiz = ET.fromstring(_xml())
    suma = sum(Decimal(c.get("Importe")) for c in raiz.findall("cfdi:Conceptos/cfdi:Concepto", NS))
    assert suma == Decimal(raiz.get("SubTotal"))


def test_fecha_con_zona_se_pasa_a_hora_de_mexico():
    xml = generar_xml(folio=1, fecha=datetime(2026, 12, 5, 19, 6, tzinfo=timezone.utc), lineas=LINEAS)
    assert ET.fromstring(xml).get("Fecha") == "2026-12-05T13:06:00"


def test_receptor_con_rfc_no_lleva_informacion_global():
    receptor = Receptor(rfc="GALR000101AB1", nombre="ROGER GARCIA", cp="44100", regimen="612", uso="G03")
    raiz = ET.fromstring(_xml(receptor=receptor))
    assert raiz.find("cfdi:InformacionGlobal", NS) is None
    assert raiz.find("cfdi:Receptor", NS).get("UsoCFDI") == "G03"


def test_pdf_se_arma_desde_el_xml():
    xml = _xml()
    datos = leer_xml(xml)
    assert datos["comprobante"]["Total"] == "1199.99"
    pdf = generar_pdf(xml)
    assert pdf.startswith(b"%PDF")
    assert len(pdf) > 1000


def test_xml_de_pedido_usa_los_detalles():
    pedido = SimpleNamespace(
        id=15,
        fecha=datetime(2026, 12, 1, 10, 0),
        fecha_pago=None,
        detalles=[
            SimpleNamespace(producto=SimpleNamespace(nombre="Pikachu"), producto_id=3,
                            cantidad=1, precio_unitario=Decimal("280.00")),
        ],
    )
    raiz = ET.fromstring(xml_de_pedido(pedido))
    assert raiz.get("Folio") == "15"
    assert raiz.find("cfdi:Conceptos/cfdi:Concepto", NS).get("Descripcion") == "Pikachu"
