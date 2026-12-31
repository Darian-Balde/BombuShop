# BombuShop — contexto de continuidad

## Objetivo

Vitrina digital de perfumería de Jujuy con catálogo, destacados, contacto por WhatsApp y panel para gestionar productos y promociones. El proyecto usa React, TypeScript y Vite.

## Estado del repositorio

- Rama actual `feature/admin-crud-y-redisenio`. `origin` está en `9008d93`; los cambios de cierre (carrousel, WhatsApp, estilos móviles, migraciones `202612290001..003`, documentación y limpieza) quedaron en el commit local listo para push y PR.
- El plan de desarrollo original quedó en `docs/plan-de-desarrollo.md`. Las capturas de referencia del catálogo están en `docs/referencia/`; `catalogo/` conserva el CSV y las fotos fuente que usa `scripts/prepare-catalog.mjs`.
- `src/App.tsx` contiene la vitrina, filtros combinados (tono, disponibilidad, búsqueda y etiquetas agrupadas de estación, momento, ocasión y género), detalle y navegación; en modo remoto también integra Supabase Auth para `/admin`. El enlace de WhatsApp usa el mensaje del plan con nombre y volumen en `ml`.
- `src/components/PerfumeTags.tsx` muestra las etiquetas agrupadas en el detalle. `src/components/admin/PerfumeDrawer.tsx` permite editar el género y seleccionar múltiples estaciones, momentos y ocasiones; el mapeo remoto normaliza los valores permitidos en `src/data/catalogMapping.ts`.
- `src/components/FeaturedCarousel.tsx` destaca 9pm Night Out, Valentino Born In Roma Intense, Khamrah, 9pm Rebel y Aqua Odyssey. Odyssey BA HA MAS permanece en el catálogo, pero no forma parte del carrusel. Khamrah y 9pm Rebel usan videos específicos para PC y móvil; Aqua Odyssey reutiliza temporalmente su video PC en móvil hasta contar con el formato vertical. El alto del carrusel es fijo por breakpoint también en móvil; los posters se muestran mientras el video activo carga. `npm run test:media` verifica sus rutas y presupuestos de tamaño.
- `src/components/AdminPanel.tsx` y `src/components/admin/` implementan el panel modular (login, resumen, perfumes, promociones, drawer de edición, confirmación de borrado y miniaturas). `src/data/perfumes.ts` contiene solo los tipos del dominio y el destacado editorial de respaldo.
- `src/data/supabaseCatalog.ts` consulta y escribe las tablas remotas mediante `@supabase/supabase-js`, y sube imágenes al bucket `Perfumes` de Supabase Storage.
- `src/data/catalogMapping.ts` convierte filas de la base al modelo de la vitrina.
- `catalogo/catalogo_perfumes_bombu.csv` contiene 17 perfumes con precios, notas, familias, acordes, descripciones y fuentes.
- `scripts/prepare-catalog.mjs` genera la vista previa local, copia imágenes y genera el SQL de importación.
- La vista previa local sirve imágenes desde `public/catalogo/` y `public/products/`. En remoto, las 13 fotos están en el bucket público `Perfumes` y `image_path` guarda su URL pública; el panel sube las imágenes nuevas al mismo bucket con ruta `timestamp-slug.ext`.
- `npm run test:catalog` valida el catálogo generado y sus imágenes. `npm run build` compila la aplicación. En Windows, si PowerShell bloquea `npm.ps1`, usar `npm.cmd run build` y `npm.cmd run test:catalog`.

## Supabase

Proyecto BombuShop en la organización del propietario. URL de proyecto
`https://rmaxadmctrwdjyfeyhfc.supabase.co`.

La configuración local existe en `.env.local` y Git la excluye. No copiar claves ni contraseñas a este documento, al repositorio o a conversaciones. `.env.example` documenta los nombres de las variables de la aplicación (`VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`). El cliente del navegador nunca debe usar `service_role`.

### Estado remoto observado

- El propietario conectó GitHub y creó las tablas `perfumes`, `promotions` y `promotion_perfumes`.
- Inicialmente las tablas solo tenían `id` y `created_at`. Se agregaron columnas de datos desde el editor SQL.
- Se importaron 13 perfumes desde el Dashboard. El editor de tablas mostró 13 registros.
- Odyssey Pink Pop cuesta 34.000 ARS y Odyssey BA HA MAS 42.000 ARS.
- La última comprobación de lectura pública devolvió HTTP 200 para las tres tablas: 13 perfumes, 0 promociones activas y 0 asociaciones. Los 13 perfumes tienen `image_path` con URL pública del bucket `Perfumes`.
- RLS verificado en remoto: `perfumes`, `promotions` y `promotion_perfumes` tienen RLS activo, lectura pública (`SELECT` con `USING true`) y escritura solo para `authenticated` (`ALL`). Storage: bucket `Perfumes` público (`public: true`) con 13 objetos y políticas de lectura pública y CRUD solo para `authenticated` limitadas a ese bucket.
- Esquema remoto regularizado por el propietario: `perfumes` con checks de estado, precio, volumen, botella, acordes y `featured_position` único; `promotions` con checks de descuento y mínimo e índice único parcial de promoción activa; `promotion_perfumes` conserva `id` como PK y suma `UNIQUE (promotion_id, perfume_id)`, FKs con `ON DELETE CASCADE` e índice en `perfume_id`.
- Las migraciones locales `202612280001_catalog.sql` y `202612280002_fragrance_sources.sql` son la base histórica; `202612290001_align_promotion_perfumes.sql`, `202612290002_rls_policies.sql` y `202612290003_storage_perfumes.sql` reproducen en el repositorio la forma de `promotion_perfumes`, las políticas RLS de tablas y el bucket/políticas de `Perfumes` verificados en remoto. `202612300001_perfume_tags.sql` agrega las columnas de etiquetas (`gender`, `seasons`, `moments`, `occasions`) y sus checks; se aplicó desde el SQL Editor y se verificó por consulta de solo lectura. No hay tabla `supabase_migrations.schema_migrations`: los cambios remotos se aplicaron por Dashboard/SQL Editor y el detalle quedó registrado en `docs/migracion-supabase.md`.
- Advisor de Supabase: quedan avisos de `auth_leaked_password_protection` (WARN de seguridad) y `multiple_permissive_policies` (WARN de rendimiento).

### Qué significa la conexión pública

La vitrina solicita los datos de productos a la API del proyecto Supabase. Supabase responde con los registros que la aplicación puede consultar. Las imágenes se descargan desde las rutas guardadas en cada producto o desde las URL públicas de Storage. Una clave publicable identifica la aplicación en estas solicitudes. Las claves privadas y contraseñas no deben incorporarse al navegador.

El error 401 observado anteriormente ya no apareció en las últimas consultas de lectura. La prueba de lectura no verifica el inicio de sesión ni la escritura administrativa.

## Próximas tareas

1. Definir si conviene restringir la lectura pública de `promotions` (y asociaciones) a la promoción activa para no exponer borradores; es solo cambio de política RLS/migración, sin código de la app.
2. Activar la protección de contraseñas filtradas en Supabase Auth para cerrar el aviso del advisor; es configuración del Dashboard, sin código de la app.
3. Confirmar disponibilidad, marcas, precios y fichas con el propietario. Las familias son clasificaciones editoriales y las etiquetas de acordes no son porcentajes medidos. Definir y cargar desde `/admin` las etiquetas de género, estación, momento y ocasión de cada perfume (hoy vacías).
4. Publicar la rama, abrir el PR y configurar las variables de entorno del hosting antes de publicar la vitrina.
5. La edición concurrente desde varios navegadores quedó fuera de alcance: la página la administrará una sola persona.

## Cómo retomar

Leer este archivo, `README.md` y `docs/migracion-supabase.md`. Ejecutar `git status`, `npm.cmd run test:catalog` y `npm.cmd run build`. No asumir que la conexión remota funciona porque la compilación sea correcta. Consultar al propietario sobre cambios remotos posteriores a esta nota.

## Última verificación

- `npm.cmd run test:catalog` finalizó correctamente (13 fichas, imágenes y registros SQL).
- `npm.cmd run build` compiló correctamente sin errores de TypeScript ni Vite.
- Se corrigió en `src/styles.css` el desborde horizontal del footer a 375px y el solapamiento del badge de estado con la marca en las tarjetas en móvil, verificado con Chrome headless a 375px y 390px.
- Se corrigió en `src/components/FeaturedCarousel.tsx` la carga de la foto de Odyssey BA HA MAS usando `image_path` remoto con respaldo local; verificado el flujo `/` → `/admin` → `/` en Chrome con el catálogo remoto.
- Se unificó el mensaje de WhatsApp con nombre y volumen según el plan.
- Se verificaron por consulta de solo lectura las políticas RLS de tablas y Storage, los 13 objetos del bucket `Perfumes`, los `image_path` remotos, las restricciones/FKs/índices y el advisor de Supabase.
- El propietario verificó manualmente el inicio/cierre de sesión real y la escritura remota desde `/admin` (P01 resuelto).
- Se agregaron las migraciones `202612290001..003` y se documentó en `docs/migracion-supabase.md` el registro de cambios aplicados manualmente en Supabase.
- Se ordenó el repositorio: el plan pasó a `docs/plan-de-desarrollo.md`, las capturas de referencia a `docs/referencia/` y se quitó el código/datos de prototipo y assets sin uso (`perfumes.ts` reducido a tipos y destacado editorial; se eliminaron SVG de productos ficticios y un CSV vacío).
- Las variables de aplicación existentes son `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. La aplicación no debe depender de las credenciales de demostración para el flujo remoto.
- Etiquetas estructuradas (2026-12-30): migración `202612300001_perfume_tags.sql` aplicada y verificada en Supabase; filtros agrupados, detalle y editor de `/admin` probados en Chrome headless a 390px (sin errores de consola ni desborde horizontal), incluida la persistencia en la demo local del panel.
