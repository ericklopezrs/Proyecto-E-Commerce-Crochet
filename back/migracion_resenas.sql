-- Reseñas de productos (estrellas + comentario opcional).
-- Ejecutar una sola vez:  psql -U postgres -d ecommerce_p26 -f migracion_resenas.sql
CREATE TABLE IF NOT EXISTS public.resenas (
    id          SERIAL PRIMARY KEY,
    producto_id integer  NOT NULL REFERENCES public.productos(id) ON DELETE CASCADE,
    usuario_id  integer  NOT NULL REFERENCES public.usuarios(id)  ON DELETE CASCADE,
    estrellas   smallint NOT NULL,
    comentario  text,
    fecha       timestamptz NOT NULL DEFAULT now(),
    -- Una reseña por usuario por producto
    CONSTRAINT uq_resena_usuario_producto UNIQUE (usuario_id, producto_id),
    CONSTRAINT ck_resena_estrellas CHECK (estrellas BETWEEN 1 AND 5)
);

CREATE INDEX IF NOT EXISTS idx_resenas_producto ON public.resenas(producto_id, fecha DESC);
