-- =========================================================
-- Multi-idioma: nombre y descripción en inglés
-- Córrelo UNA vez en tu base (pgAdmin → Query Tool).
-- Si un producto no tiene traducción, el front muestra el español.
-- =========================================================

ALTER TABLE public.categorias ADD COLUMN IF NOT EXISTS nombre_en      varchar(100);
ALTER TABLE public.categorias ADD COLUMN IF NOT EXISTS descripcion_en text;
ALTER TABLE public.productos  ADD COLUMN IF NOT EXISTS nombre_en      varchar(100);
ALTER TABLE public.productos  ADD COLUMN IF NOT EXISTS descripcion_en text;

-- ---------- Categorías ----------
UPDATE public.categorias SET nombre_en = 'Animals',
  descripcion_en = 'Handmade amigurumi puppies, kittens and forest animals'
  WHERE nombre = 'Animales';

UPDATE public.categorias SET nombre_en = 'Marvel',
  descripcion_en = 'Marvel universe heroes and villains in crochet'
  WHERE nombre = 'Marvel';

UPDATE public.categorias SET nombre_en = 'DC Comics',
  descripcion_en = 'Iconic DC heroes and characters as plushies'
  WHERE nombre = 'DC Comics';

UPDATE public.categorias SET nombre_en = 'Cartoons',
  descripcion_en = 'Classic and modern characters from animated series'
  WHERE nombre = 'Caricaturas';

UPDATE public.categorias SET nombre_en = 'Anime & Video Games',
  descripcion_en = 'Collectible plushies from your favorite anime and video games'
  WHERE nombre = 'Anime y Videojuegos';

-- ---------- Productos ----------
UPDATE public.productos SET nombre_en = 'Crochet Cat',
  descripcion_en = 'Handmade miniature kitten with safety eyes and fluffy yarn'
  WHERE nombre = 'Gato Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Corgi Dog',
  descripcion_en = 'Crocheted corgi plushie with a little scarf'
  WHERE nombre = 'Perro Corgi Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Chick Rattle',
  descripcion_en = 'Chick knitted with cotton yarn, soft and safe for babies'
  WHERE nombre = 'Pollo Sonajero Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Spider-Man',
  descripcion_en = '20 cm crocheted Spider-Man with a detailed suit'
  WHERE nombre = 'Spiderman Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Baby Groot',
  descripcion_en = 'Little handmade Groot in his flowerpot'
  WHERE nombre = 'Baby Groot Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Batman',
  descripcion_en = 'The Dark Knight in a cute crocheted version'
  WHERE nombre = 'Batman Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Snoopy',
  descripcion_en = 'Classic Snoopy plushie knitted in black and white yarn'
  WHERE nombre = 'Snoopy Crochet';

UPDATE public.productos SET nombre_en = 'Crochet Pikachu',
  descripcion_en = 'Fluffy handmade Pikachu with its signature red cheeks'
  WHERE nombre = 'Pikachu Crochet';

-- Revisa cuáles quedaron sin traducir (agrégales el inglés desde el admin):
SELECT id, nombre FROM public.productos WHERE nombre_en IS NULL;
