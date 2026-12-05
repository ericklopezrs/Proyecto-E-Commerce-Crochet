import enum
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy.orm import selectinload

from decimal import Decimal
from mercadoPago_client import crear_orden

import strawberry
from email_validator import EmailNotValidError, validate_email
from passlib.context import CryptContext
from sqlalchemy import func, select, update
from strawberry.schema.config import StrawberryConfig

from auth import requerir_admin, requerir_usuario
from jwt_service import (
    decodificar_token,
    generar_access_token,
    generar_refresh_token,
)
from models import (
    CategoriaModel,
    DetallePedidoModel,
    PedidoModel,
    ProductoModel,
    RefreshTokenModel,
    UsuarioModel,
)

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


@strawberry.enum
class RolUsuario(enum.Enum):
    CLIENTE = "CLIENTE"
    ADMIN = "ADMIN"


@strawberry.type
class Usuario:
    id: strawberry.ID
    nombre: str
    email: str
    rol: RolUsuario

    @classmethod
    def from_orm(cls, obj: UsuarioModel) -> "Usuario":
        return cls(
            id=str(obj.id),
            nombre=obj.nombre,
            email=obj.email,
            rol=RolUsuario(obj.rol),
        )


@strawberry.type
class Producto:
    id: strawberry.ID
    nombre: str
    precio: float
    stock: int
    activo: bool
    _orm: strawberry.Private[ProductoModel]
    descripcion: Optional[str] = None
    imagen: Optional[str] = None
    nombre_en: Optional[str] = None
    descripcion_en: Optional[str] = None

    @classmethod
    def from_orm(cls, obj: ProductoModel) -> "Producto":
        return cls(
            id=str(obj.id),
            nombre=obj.nombre,
            precio=float(obj.precio),
            stock=obj.stock,
            activo=obj.activo,
            descripcion=obj.descripcion,
            imagen=obj.imagen,
            nombre_en=obj.nombre_en,
            descripcion_en=obj.descripcion_en,
            _orm=obj,
        )
        
    @strawberry.field
    def categoria(self) -> Optional["Categoria"]:
        return Categoria.from_orm(self._orm.categoria) if self._orm.categoria else None

@strawberry.type
class Categoria:
    id: strawberry.ID
    nombre: str
    _orm: strawberry.Private[CategoriaModel]
    descripcion: Optional[str] = None
    nombre_en: Optional[str] = None
    descripcion_en: Optional[str] = None

    @classmethod
    def from_orm(cls, obj: CategoriaModel) -> "Categoria":
        return cls(
            id=str(obj.id),
            nombre=obj.nombre,
            descripcion=obj.descripcion,
            nombre_en=obj.nombre_en,
            descripcion_en=obj.descripcion_en,
            _orm=obj,
        )

    @strawberry.field
    def productos(self) -> list["Producto"]:
        return [Producto.from_orm(p) for p in self._orm.productos if p.activo]


@strawberry.type
class DetallePedido:
    id: strawberry.ID
    cantidad: int
    precio_unitario: float
    _orm: strawberry.Private[DetallePedidoModel]

    @classmethod
    def from_orm(cls, obj: DetallePedidoModel) -> "DetallePedido":
        return cls(
            id=str(obj.id),
            cantidad=obj.cantidad,
            precio_unitario=float(obj.precio_unitario),
            _orm=obj,
        )

    @strawberry.field
    def producto(self) -> "Producto":
        return Producto.from_orm(self._orm.producto) if self._orm.producto else None

@strawberry.type
class Pedido:
    id: strawberry.ID
    fecha: str
    total: float
    status: str
    _orm: strawberry.Private[PedidoModel]

    @classmethod
    def from_orm(cls, obj: PedidoModel) -> "Pedido":
        fecha = obj.fecha
        if isinstance(fecha, datetime):
            fecha = fecha.isoformat()
        return cls(
            id=str(obj.id),
            fecha=fecha,
            total=float(obj.total),
            status=obj.status,
            _orm=obj,
        )

    @strawberry.field
    def usuario(self) -> Optional["Usuario"]:
        return Usuario.from_orm(self._orm.usuario) if self._orm.usuario else None

    @strawberry.field
    def detalles(self) -> list["DetallePedido"]:
        return [DetallePedido.from_orm(d) for d in self._orm.detalles]
        


@strawberry.input
class ItemPedidoInput:
    producto_id: strawberry.ID
    cantidad: int
    precio_unitario: float


@strawberry.input
class LoginInput:
    email: str
    password: str


@strawberry.input
class UsuarioInput:
    nombre: str
    email: str
    password: str


@strawberry.type
class AuthPayload:
    access_token: str
    refresh_token: str
    usuario: Usuario

@strawberry.type
class PagoPayload:
    checkout_url: str
    orden_id: str

@strawberry.type
class RefreshPayload:
    access_token: str
    refresh_token: str


@strawberry.type
class DireccionCP:
    cp: str
    estado: str
    municipio: str
    ciudad: Optional[str]
    colonias: list[str]


@strawberry.type
class KPIDashboard:
    ventas_mes: float
    pedidos_mes: int
    clientes_total: int
    peluches_catalogo: int
    cambio_ventas: Optional[float] = None
    cambio_pedidos: Optional[float] = None


@strawberry.type
class PuntoSerie:
    etiqueta: str
    valor: float


@strawberry.type
class PuntoCategoria:
    etiqueta: str
    valor: float
    color: str


@strawberry.type
class DashboardAdmin:
    kpis: KPIDashboard
    ventas_por_mes: list[PuntoSerie]
    pedidos_por_dia: list[PuntoSerie]
    ventas_por_categoria: list[PuntoCategoria]


@strawberry.type
class ProductoEvento:
    id: strawberry.ID
    nombre: str
    precio: float
    stock: int
    activo: bool
    descripcion: Optional[str] = None
    imagen: Optional[str] = None
    categoria_id: Optional[strawberry.ID] = None
    nombre_en: Optional[str] = None
    descripcion_en: Optional[str] = None


@strawberry.type
class UsuarioEvento:
    id: strawberry.ID
    nombre: str
    email: str


@strawberry.type
class ProductoMiniEvento:
    id: strawberry.ID
    nombre: str
    imagen: Optional[str] = None


@strawberry.type
class DetalleEvento:
    id: strawberry.ID
    cantidad: int
    precio_unitario: float
    producto: Optional[ProductoMiniEvento] = None


@strawberry.type
class PedidoEvento:
    id: strawberry.ID
    fecha: str
    total: float
    status: str
    detalles: list[DetalleEvento]
    fecha_pago: Optional[str] = None
    direccion_envio: Optional[str] = None
    usuario: Optional[UsuarioEvento] = None

    @classmethod
    def from_dict(cls, d: dict) -> "PedidoEvento":
        u = d.get("usuario")
        return cls(
            id=d["id"],
            fecha=d["fecha"],
            total=d["total"],
            status=d["status"],
            fecha_pago=d.get("fecha_pago"),
            direccion_envio=d.get("direccion_envio"),
            usuario=UsuarioEvento(**u) if u else None,
            detalles=[
                DetalleEvento(
                    id=x["id"],
                    cantidad=x["cantidad"],
                    precio_unitario=x["precio_unitario"],
                    producto=ProductoMiniEvento(**x["producto"]) if x["producto"] else None,
                )
                for x in d["detalles"]
            ],
        )


@strawberry.type
class Subscription:
    @strawberry.subscription(name="productoCambiado")
    async def producto_cambiado(self) -> AsyncGenerator[ProductoEvento, None]:
        async for datos in escuchar():
            yield ProductoEvento(**datos)

    @strawberry.subscription(name="pedidoCambiado")
    async def pedido_cambiado(
        self, info: strawberry.Info
    ) -> AsyncGenerator[PedidoEvento, None]:
        uid = _usuario_de_ws(info)
        if not await _es_admin_activo(uid):
            raise Exception("Solo administradores")

        async for datos in escuchar("pedidos"):
            # Si lo degradaron o desactivaron mientras escuchaba, se corta
            if not await _es_admin_activo(uid):
                raise Exception("Solo administradores")
            yield PedidoEvento.from_dict(datos)


def _validar_producto(nombre=None, precio=None, stock=None):
    if nombre is not None:
        if not nombre.strip():
            raise Exception("El nombre no puede estar vacío")
        if len(nombre) > 100:
            raise Exception("El nombre no puede pasar de 100 caracteres")
    if precio is not None and precio <= 0:
        raise Exception("El precio debe ser mayor a 0")
    if stock is not None and stock < 0:
        raise Exception("El stock no puede ser negativo")

@strawberry.type
class Query:
    @strawberry.field(name="miPedido")
    async def mi_pedido(
        self, info: strawberry.Info, id: strawberry.ID
    ) -> Optional[Pedido]:
        usuario_token = requerir_usuario(info)
        obj = await info.context["session"].get(PedidoModel, int(id))
        if obj is None or obj.usuario_id != int(usuario_token["usuario_id"]):
            return None
        return Pedido.from_orm(obj)

    @strawberry.field(name="misPedidos")
    async def mis_pedidos(self, info: strawberry.Info) -> list[Pedido]:
        usuario_token = requerir_usuario(info)
        result = await info.context["session"].execute(
            select(PedidoModel)
            .where(PedidoModel.usuario_id == int(usuario_token["usuario_id"]))
            .order_by(PedidoModel.fecha.desc(), PedidoModel.id.desc())
        )
        return [Pedido.from_orm(p) for p in result.scalars().all()]    


    @strawberry.field
    async def categorias(self, info: strawberry.Info) -> list[Categoria]:
        result = await info.context["session"].execute(
            select(CategoriaModel)
            .options(selectinload(CategoriaModel.productos))
            .order_by(CategoriaModel.id)
        )
        return [Categoria.from_orm(c) for c in result.scalars().all()]

    @strawberry.field
    async def categoria(
        self, info: strawberry.Info, id: strawberry.ID
    ) -> Optional[Categoria]:
        obj = await info.context["session"].get(
            CategoriaModel, int(id),
            options=[selectinload(CategoriaModel.productos)]
        )
        return Categoria.from_orm(obj) if obj else None

    @strawberry.field
    async def productos(
        self,
        info: strawberry.Info,
        limit: Optional[int] = None,
        offset: Optional[int] = None,
    ) -> list[Producto]:
        result = await info.context["session"].execute(
            select(ProductoModel)
            .where(ProductoModel.activo.is_(True))
            .order_by(ProductoModel.id)
            .limit(limit)
            .offset(offset)
        )
        return [Producto.from_orm(p) for p in result.scalars().all()]

    @strawberry.field
    async def producto(self, info: strawberry.Info, id: strawberry.ID) -> Optional[Producto]:
        obj = await info.context["session"].get(ProductoModel, int(id))
        return Producto.from_orm(obj) if obj and obj.activo else None

    @strawberry.field
    async def pedidos(self, info: strawberry.Info) -> list[Pedido]:
        requerir_admin(info)
        result = await info.context["session"].execute(
            select(PedidoModel).order_by(PedidoModel.id)
        )
        return [Pedido.from_orm(p) for p in result.scalars().all()]


@strawberry.type
class Mutation:

    @strawberry.mutation(name="iniciarPago")
    async def iniciar_pago(
        self, info: strawberry.Info, *, pedido_id: strawberry.ID
    ) -> PagoPayload:
        session = info.context["session"]
        usuario_token = requerir_usuario(info)

        pedido = await session.get(PedidoModel, int(pedido_id))
        if pedido is None or pedido.usuario_id != int(usuario_token["usuario_id"]):
            raise Exception("Pedido no encontrado")
        if pedido.status != "PENDIENTE":
            raise Exception("Este pedido ya no está pendiente de pago")

        items = [
            {
                "titulo": d.producto.nombre,
                "cantidad": d.cantidad,
                "precio": d.precio_unitario,
            }
            for d in pedido.detalles
        ]
        orden = await crear_orden(pedido.id, items)
        return PagoPayload(checkout_url=orden["checkout_url"], orden_id=orden["id"])

    @strawberry.mutation(name="crearProducto")
    
    async def crear_producto(
        self, info: strawberry.Info, *,
        nombre: str,
        precio: float,
        stock: int,
        categoria_id: strawberry.ID,
        descripcion: Optional[str] = None,
        imagen: Optional[str] = None,
        nombre_en: Optional[str] = None,
        descripcion_en: Optional[str] = None,
    ) -> Producto:
        requerir_admin(info)
        _validar_producto(nombre, precio, stock)
        session = info.context["session"]

        categoria = await session.get(CategoriaModel, int(categoria_id))
        if categoria is None:
            raise Exception(f"No existe la categoría {categoria_id}")

        producto = ProductoModel(
            nombre=nombre,
            descripcion=descripcion,
            precio=precio,
            imagen=imagen,
            stock=stock,
            categoria=categoria,
            nombre_en=(nombre_en or "").strip() or None,
            descripcion_en=(descripcion_en or "").strip() or None,
        )
        session.add(producto)
        await session.commit()
        return Producto.from_orm(producto)

    @strawberry.mutation(name="actualizarProducto")
    async def actualizar_producto(
        self, info: strawberry.Info, id: strawberry.ID, *,
        nombre: Optional[str] = None,
        precio: Optional[float] = None,
        stock: Optional[int] = None,
        descripcion: Optional[str] = None,
        categoria_id: Optional[strawberry.ID] = None,
        imagen: Optional[str] = None,
        nombre_en: Optional[str] = None,
        descripcion_en: Optional[str] = None,
    ) -> Producto:

        requerir_admin(info)
        _validar_producto(nombre, precio, stock)
        session = info.context["session"]

        producto = await session.get(ProductoModel, int(id))
        if producto is None:
            raise Exception(f"No existe el producto {id}")

        if nombre is not None:
            producto.nombre = nombre
        if precio is not None:
            producto.precio = precio
        if stock is not None:
            producto.stock = stock
        if descripcion is not None:
            producto.descripcion = descripcion
        if imagen is not None:
            producto.imagen = imagen
        # "" borra la traducción (vuelve a mostrarse el español)
        if nombre_en is not None:
            producto.nombre_en = nombre_en.strip() or None
        if descripcion_en is not None:
            producto.descripcion_en = descripcion_en.strip() or None
        if categoria_id is not None:
            categoria = await session.get(CategoriaModel, int(categoria_id))
            if categoria is None:
                raise Exception(f"No existe la categoría {categoria_id}")
            producto.categoria = categoria

        await session.commit()
        return Producto.from_orm(producto)

    @strawberry.mutation(name="eliminarProducto")
    async def eliminar_producto(self, info: strawberry.Info, id: strawberry.ID) -> bool:
        requerir_admin(info)
        session = info.context["session"]

        producto = await session.get(ProductoModel, int(id))
        if producto is None:
            raise Exception(f"No existe el producto {id}")

        producto.activo = False
        await session.commit()
        return True
    
    @strawberry.mutation(name="restaurarProducto")
    async def restaurar_producto(self, info: strawberry.Info, id: strawberry.ID) -> Producto:
        requerir_admin(info)
        session = info.context["session"]

        producto = await session.get(ProductoModel, int(id))
        if producto is None:
            raise Exception(f"No existe el producto {id}")

        producto.activo = True
        await session.commit()
        return Producto.from_orm(producto)

    @strawberry.mutation
    async def login(self, info: strawberry.Info, datos: LoginInput) -> AuthPayload:
        session = info.context["session"]

        result = await session.execute(
            select(UsuarioModel).where(UsuarioModel.email == datos.email)
        )
        usuario = result.scalars().first()

        if usuario is None:
            raise Exception("Credenciales inválidas")

        try:
            password_ok = pwd_context.verify(datos.password, usuario.password)
        except Exception:
            password_ok = False

        if not password_ok:
            raise Exception("Credenciales inválidas")

        payload_datos = {
            "usuario_id": usuario.id,
            "email": usuario.email,
            "rol": usuario.rol,
        }
        access_token = generar_access_token(payload_datos)
        refresh_token, jti = generar_refresh_token(payload_datos)

        session.add(RefreshTokenModel(
            usuario_id=usuario.id,
            jti=uuid.UUID(jti),
            usado=False,
            expires_at=datetime.now(timezone.utc) + timedelta(days=7),
        ))
        await session.commit()

        return AuthPayload(
            access_token=access_token,
            refresh_token=refresh_token,
            usuario=Usuario.from_orm(usuario),
        )

    @strawberry.mutation(name="crearUsuario")
    async def crear_usuario(self, info: strawberry.Info, datos: UsuarioInput) -> Usuario:
        session = info.context["session"]

        try:
            email_info = validate_email(datos.email, check_deliverability=True)
            normalized_email = email_info.normalized
        except EmailNotValidError as e:
            raise Exception(f"Correo inválido: {e}")

        result = await session.execute(
            select(UsuarioModel).where(UsuarioModel.email == normalized_email)
        )
        if result.scalars().first() is not None:
            raise Exception("Este correo ya se encuentra registrado")

        usuario = UsuarioModel(
            nombre=datos.nombre,
            email=normalized_email,
            password=pwd_context.hash(datos.password),
        )
        session.add(usuario)
        await session.commit()
        await session.refresh(usuario)

        return Usuario.from_orm(usuario)

    @strawberry.mutation(name="refrescarToken")
    async def refrescar_token(self, info: strawberry.Info, refresh_token: str) -> RefreshPayload:
        session = info.context["session"]

        payload = decodificar_token(refresh_token)
        if payload is None or payload.get("tipo") != "refresh":
            raise Exception("Refresh Token Inválido")

        jti = uuid.UUID(payload["jti"])
        usuario_id = payload["usuario_id"]

        result = await session.execute(
            select(RefreshTokenModel).where(RefreshTokenModel.jti == jti)
        )
        row = result.scalars().first()
        if row is None:
            raise Exception("Refresh Token Inválido")

        if row.usado:
            await session.execute(
                update(RefreshTokenModel)
                .where(RefreshTokenModel.usuario_id == usuario_id)
                .values(usado=True)
            )
            await session.commit()
            raise Exception("Refresh Token ya utilizado - Sesión Terminada")

        row.usado = True

        usuario = await session.get(UsuarioModel, usuario_id)
        if usuario is None:
            raise Exception("Usuario no encontrado")

        payload_datos = {
            "usuario_id": usuario.id,
            "email": usuario.email,
            "rol": usuario.rol,
        }
        nuevo_access = generar_access_token(payload_datos)
        nuevo_refresh, nuevo_jti = generar_refresh_token(payload_datos)

        session.add(RefreshTokenModel(
            usuario_id=usuario.id,
            jti=uuid.UUID(nuevo_jti),
            usado=False,
            expires_at=datetime.now(timezone.utc) + timedelta(days=7),
        ))
        await session.commit()

        return RefreshPayload(access_token=nuevo_access, refresh_token=nuevo_refresh)

    @strawberry.mutation
    async def logout(self, info: strawberry.Info, refresh_token: str) -> bool:
        session = info.context["session"]

        payload = decodificar_token(refresh_token)
        if payload is None or payload.get("tipo") != "refresh":
            raise Exception("Refresh Token Inválido")

        result = await session.execute(
            select(RefreshTokenModel).where(RefreshTokenModel.jti == uuid.UUID(payload["jti"]))
        )
        row = result.scalars().first()
        if row is None:
            raise Exception("Refresh Token Inválido")

        row.usado = True
        await session.commit()
        return True

    @strawberry.mutation(name="registrarPedido")
    async def registrar_pedido(
        self, info: strawberry.Info, *,
        usuario_id: strawberry.ID,
        total: float,
        items: list[ItemPedidoInput],
    ) -> Pedido:
        session = info.context["session"]
        usuario = requerir_usuario(info)

        pedido = PedidoModel(
            usuario_id=int(usuario["usuario_id"]),
            total=0,
            status="PENDIENTE",
            fecha=func.now(),
        )
        session.add(pedido)
        await session.flush()   #  asegura que el pedido ya tenga id

        total_servidor = Decimal("0")
        for item in items:
            producto = await session.get(
                ProductoModel, int(item.producto_id), with_for_update=True
            )
            if producto is None or not producto.activo:
                raise Exception(f"El producto {item.producto_id} ya no está disponible")
            if producto.stock < item.cantidad:
                raise Exception(
                    f"Stock insuficiente de '{producto.nombre}': "
                    f"quedan {producto.stock}, se piden {item.cantidad}"
                )
            producto.stock -= item.cantidad
            total_servidor += producto.precio * item.cantidad
            session.add(DetallePedidoModel(
                pedido=pedido,
                producto=producto,
                cantidad=item.cantidad,
                precio_unitario=producto.precio,
            ))


        pedido.total = total_servidor
        await session.commit()

        await session.refresh(pedido)
        return Pedido.from_orm(pedido)


schema = strawberry.Schema(
    query=Query,
    mutation=Mutation,
    config=StrawberryConfig(auto_camel_case=False),
)

