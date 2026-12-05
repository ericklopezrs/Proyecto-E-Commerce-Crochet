# Configuración común de las pruebas.
# - Mete la carpeta back/ al path para poder hacer "import main", "import factura_xml"...
# - Pone variables de entorno de mentira: las pruebas no se conectan a ninguna BD.
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ.setdefault("SECRET_KEY", "clave-solo-para-pruebas")
os.environ.setdefault("DB_USER", "ci")
os.environ.setdefault("DB_PASSWORD", "ci")
os.environ.setdefault("DB_HOST", "localhost")
os.environ.setdefault("DB_PORT", "5432")
os.environ.setdefault("DB_NAME", "ci")
