# Catálogo y Supabase

## Vista previa local

`npm run dev` muestra el catálogo preparado desde `catalogo/catalogo_perfumes_bombu.csv`. Para regenerarlo después de editar el CSV, ejecutar `node scripts/prepare-catalog.mjs`. El script usa las asociaciones de nombres definidas en el archivo, copia las fotos asociadas a `public/catalogo/` y genera la vista previa y el SQL de importación.

La vista previa local sirve las fotos desde `/catalogo/` y `/products/`. En el proyecto remoto, las 13 fotos del catálogo están alojadas en el bucket público `Perfumes` de Supabase Storage y la columna `image_path` guarda la URL pública de cada imagen. Las imágenes nuevas subidas desde el panel remoto siguen el mismo mecanismo (`timestamp-slug.ext` en `Perfumes`).

## Revisión de datos

- Se prepararon 17 filas y 17 imágenes. Odyssey Pink Pop quedó a 34.000 ARS y Odyssey BA HA MAS a 42.000 ARS. Valentino Uomo Born In Roma Intense se agregó con datos de Fragrantica y precio de referencia de 25.000 ARS (a confirmar). Khamrah, 9pm Rebel y Odyssey Mandarin Sky también se cargaron en Supabase con datos de Fragrantica y precios de referencia (42.000, 45.000 y 42.000 ARS, a confirmar).
- Le Male Silver My Skin, Valentino Uomo Born In Roma Coral Fantasy y The Most Wanted Parfum usan los nombres de imagen confirmados.
- Las familias, notas y acordes se tomaron de las fichas enlazadas en la columna `Fuente`. Las descripciones son resúmenes propios. Los acordes se muestran como etiquetas sin porcentajes medidos. La edición Silver My Skin utiliza las notas de Le Mâle EDT, identificado por Parfumo como su fragancia de base.
- Las marcas se dedujeron de los nombres. La disponibilidad inicial es Disponible. Confirmarla antes de publicar.
- La migración `202612280002_fragrance_sources.sql` agrega la columna de fuente. El SQL de importación actualiza los datos olfativos de coincidencias por nombre y volumen, por lo que conviene revisar las descripciones existentes antes de ejecutarlo.
- Las capturas originales del catálogo se conservan en `docs/referencia/`.

## Migraciones del repositorio

El repositorio reproduce el estado remoto con estas migraciones, en orden:

1. `supabase/migrations/202612280001_catalog.sql`: tablas `perfumes`, `promotions` y `promotion_perfumes`, checks, `featured_position` único e índice único parcial de promoción activa.
2. `supabase/migrations/202612280002_fragrance_sources.sql`: columna `source_url`.
3. `supabase/migrations/202612290001_align_promotion_perfumes.sql`: alinea `promotion_perfumes` con la forma remota regularizada: conserva `id` identity como PK y `created_at`, mantiene `UNIQUE (promotion_id, perfume_id)`, FKs con `ON DELETE CASCADE` e índice por `perfume_id`. Es idempotente.
4. `supabase/migrations/202612290002_rls_policies.sql`: activa RLS en las tres tablas, con lectura pública (`SELECT` para `public`) y acceso total para `authenticated`.
5. `supabase/migrations/202612290003_storage_perfumes.sql`: crea/actualiza el bucket público `Perfumes` y sus políticas de lectura pública y alta/edición/borrado solo para `authenticated` limitadas a ese bucket.
6. `supabase/migrations/202612300001_perfume_tags.sql`: agrega a `perfumes` las columnas `gender` (`Hombre`, `Mujer`, `Unisex` o `null`), `seasons` (`Invierno`, `Primavera`, `Verano`, `Otoño`), `moments` (`Día`, `Noche`) y `occasions` (`Diario`, `Fiesta`, `Cita`, `Oficina`), con arrays no nulos por defecto `'{}'` y checks de valores permitidos. Es idempotente y quedó cubierta por las políticas RLS existentes de `perfumes`.

Los nombres de las políticas de tablas y Storage se conservan iguales a los existentes en el proyecto remoto. Las migraciones no se aplicaron con Supabase CLI (el proyecto no tiene `supabase_migrations.schema_migrations`); son la versión registrada en Git de lo aplicado por Dashboard/SQL Editor y pueden ejecutarse de forma idempotente sobre una base nueva.

## Registro de cambios aplicados en Supabase (manual)

Los siguientes cambios se hicieron directamente en el proyecto `https://rmaxadmctrwdjyfeyhfc.supabase.co` desde el Dashboard y el SQL Editor, antes de versionarlos en las migraciones anteriores:

1. **Regularización de esquema:** se agregaron checks de `state`, `price`, `volume`, `bottle`, `accords` y `featured_position` en `perfumes`; `discount` y `minimum` en `promotions`; unicidad de `featured_position`; índice único parcial `promotions_one_active`; en `promotion_perfumes` se conservó `id` como PK, se sumó `created_at`, `UNIQUE (promotion_id, perfume_id)`, FKs con `ON DELETE CASCADE` e índice `promotion_perfumes_perfume_id_idx`.
2. **RLS de tablas:** RLS activo en `perfumes`, `promotions` y `promotion_perfumes`. Políticas `Enable read access for all users` (`SELECT` público, `USING true`) y `Admin full access` (`ALL` para `authenticated`).
3. **Storage:** bucket `Perfumes` con `public: true`, sin límite de tamaño ni MIME. Políticas `Lectura 87akzz_0` (`SELECT` público) y `subida/edicion 87akzz_0..3` (`INSERT`, `UPDATE`, `SELECT`, `DELETE` para `authenticated`), todas restringidas a `bucket_id = 'Perfumes'`.
4. **Imágenes:** se subieron las 13 fotos al bucket `Perfumes` y se actualizó `perfumes.image_path` con la URL pública de cada objeto. No se guardaron archivos locales en la base remota.
5. **Datos:** se importaron 13 perfumes desde el Dashboard. Odyssey Pink Pop cuesta 34.000 ARS y Odyssey BA HA MAS 42.000 ARS. Al cierre de esta verificación hay 13 perfumes, 0 promociones y 0 asociaciones.
6. **Etiquetas estructuradas (2026-12-30):** se aplicó `202612300001_perfume_tags.sql` desde el SQL Editor del Dashboard (el MCP de Supabase solo tiene acceso de lectura). Verificación posterior de solo lectura: existen `gender`, `seasons`, `moments` y `occasions` con sus cuatro checks (`perfumes_gender_check`, `perfumes_seasons_check`, `perfumes_moments_check`, `perfumes_occasions_check`); los registros existentes conservan `gender = null` y arrays vacíos hasta cargar sus etiquetas.

Verificación de solo lectura al cierre: las constraints, FKs, índices, políticas, bucket y los 13 `image_path` coinciden con lo descrito. El advisor de Supabase solo reporta `auth_leaked_password_protection` (WARN) y `multiple_permissive_policies` (WARN de rendimiento).

## Importación remota

Los archivos preparados no deben ejecutarse a ciegas sobre datos existentes. La migración de estructura está en `supabase/migrations/202612280001_catalog.sql` y los registros en `docs/catalogo-importacion.sql`. Revisar el esquema, el acceso a los datos y los valores antes de aplicarlos al proyecto de destino. Comprobar si la integración de GitHub ya aplicó la migración y si los datos remotos ya existen antes de ejecutar SQL manualmente. `docs/catalogo-importacion.sql` es el SQL generado por `scripts/prepare-catalog.mjs` para la importación inicial; no debe reejecutarse sobre la base remota ya cargada sin revisar diferencias.

## Conexión de lectura y escritura

La aplicación utiliza `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` cuando se configura el proyecto en `.env.local`. `.env.example` muestra los nombres. La URL del proyecto es `https://rmaxadmctrwdjyfeyhfc.supabase.co`. No incluir claves secretas en la aplicación ni compartirlas por chat.

Al configurar la URL, la aplicación consulta las tablas remotas y muestra un mensaje si la carga falla. Sin URL configurada, utiliza la vista previa local y `/admin` funciona como demo local con almacenamiento del navegador.

Con la configuración remota, `/admin` requiere iniciar sesión con Supabase Auth. Las operaciones de creación, edición, cambio de estado y borrado de perfumes, la gestión de promociones y la subida de imágenes al bucket `Perfumes` usan la sesión autenticada. Las políticas RLS de tablas y Storage ya están versionadas en las migraciones y fueron verificadas en remoto; el propietario verificó manualmente inicio/cierre de sesión y escritura remota desde `/admin`.
