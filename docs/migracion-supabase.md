# Catálogo y Supabase

## Vista previa local

`npm run dev` muestra el catálogo preparado desde `catalogo/catalogo_perfumes_bombu.csv`. Para regenerarlo después de editar el CSV, ejecutar `node scripts/prepare-catalog.mjs`. El script usa las asociaciones de nombres definidas en el archivo, copia las fotos asociadas a `public/catalogo/` y genera la vista previa y el SQL de importación.

Las fotos se sirven desde la aplicación en `/catalogo/`. Supabase guardará la ruta de cada foto. Así las imágenes se muestran al publicar también los archivos de `public/`. Si más adelante se trasladan a Supabase Storage, `image_path` admite la URL de la imagen alojada.

## Revisión de datos

- Se prepararon 13 filas y 13 imágenes. Odyssey Pink Pop quedó a 34.000 ARS y Odyssey BA HA MAS a 42.000 ARS.
- Le Male Silver My Skin, Valentino Uomo Born In Roma Coral Fantasy y The Most Wanted Parfum usan los nombres de imagen confirmados.
- Las familias, notas y acordes se tomaron de las fichas enlazadas en la columna `Fuente`. Las descripciones son resúmenes propios. Los acordes se muestran como etiquetas sin porcentajes medidos. La edición Silver My Skin utiliza las notas de Le Mâle EDT, identificado por Parfumo como su fragancia de base.
- Las marcas se dedujeron de los nombres. La disponibilidad inicial es Disponible. Confirmarla antes de publicar.
- La migración `202612280002_fragrance_sources.sql` agrega la columna de fuente. El SQL de importación actualiza los datos olfativos de coincidencias por nombre y volumen, por lo que conviene revisar las descripciones existentes antes de ejecutarlo.
- `1.jpeg` y `2.jpeg` son capturas del catálogo y se conservaron como referencia.

## Importación remota

Los archivos preparados todavía no se ejecutaron en Supabase. La migración de estructura está en `supabase/migrations/202612280001_catalog.sql` y los registros en `docs/catalogo-importacion.sql`. Revisar el esquema, el acceso a los datos y los valores antes de aplicarlos al proyecto de destino. Comprobar si la integración de GitHub ya aplicó la migración antes de ejecutarla manualmente.

## Conexión de lectura

La aplicación utiliza `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` cuando se configura el proyecto en `.env.local`. `.env.example` muestra los nombres. La URL del proyecto es `https://rmaxadmctrwdjyfeyhfc.supabase.co`. Para completar la conexión hace falta la clave publicable del proyecto, disponible en el dashboard. No incluir claves secretas en la aplicación ni compartirlas por chat.

Al configurar la URL, la aplicación consulta las tablas remotas y muestra un mensaje si la carga falla. Sin URL configurada, utiliza la vista previa local. El panel administrador sigue siendo una demo local y la edición remota queda pendiente.
