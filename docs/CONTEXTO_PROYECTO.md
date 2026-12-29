# BombuShop — contexto de continuidad

## Objetivo

Vitrina digital de perfumería de Jujuy con catálogo, destacados, contacto por WhatsApp y panel para gestionar productos y promociones. El proyecto usa React, TypeScript y Vite.

## Estado del repositorio

- Rama actual `feature/supabase-integration`, basada en el merge del PR #2 del panel administrador.
- Los cambios de esta etapa están locales y sin commit. Revisar `git status` antes de continuar.
- `src/App.tsx` contiene la vitrina, filtros, detalle y navegación.
- `src/components/FeaturedCarousel.tsx` conserva el video de Odyssey BA HA MAS.
- `src/components/AdminPanel.tsx` es un prototipo con almacenamiento local del navegador. No guarda cambios en Supabase.
- `src/data/supabaseCatalog.ts` consulta las tablas mediante la API REST de Supabase cuando hay URL configurada.
- `src/data/catalogMapping.ts` convierte filas de la base al modelo de la vitrina.
- `catalogo/catalogo_perfumes_bombu.csv` contiene 13 perfumes con precios, notas, familias, acordes, descripciones y fuentes.
- `scripts/prepare-catalog.mjs` genera la vista previa local, copia imágenes y genera el SQL de importación.
- Las imágenes se sirven desde `public/catalogo/` y `public/products/`. Las rutas guardadas en la base dependen de que la aplicación publique estos archivos.
- `npm run test:catalog` valida el catálogo generado y sus imágenes. `npm run build` compila la aplicación.

## Supabase

Proyecto BombuShop en la organización del propietario. URL de proyecto
`https://rmaxadmctrwdjyfeyhfc.supabase.co`.

La configuración local existe en `.env.local` y Git la excluye. No copiar claves ni contraseñas a este documento, al repositorio o a conversaciones. `.env.example` documenta los nombres de las variables de la aplicación.

### Estado remoto observado

- El propietario conectó GitHub y creó las tablas `perfumes`, `promotions` y `promotion_perfumes`.
- Inicialmente las tablas solo tenían `id` y `created_at`. Se agregaron columnas de datos desde el editor SQL.
- Se importaron 13 perfumes desde el Dashboard. El editor de tablas mostró 13 registros.
- Odyssey Pink Pop cuesta 34.000 ARS y Odyssey BA HA MAS 42.000 ARS.
- La última comprobación de lectura devolvió HTTP 200 para las tres tablas. Se recibieron 13 perfumes, 0 promociones activas y 0 asociaciones.
- El propietario informa que el técnico configuró Supabase Auth, las políticas RLS y un usuario administrador. No se verificó el inicio de sesión con esa cuenta desde la aplicación.
- La aplicación todavía no integra Supabase Auth. `/admin` muestra «Panel en preparación» en modo remoto. El panel de demostración conserva su acceso y almacenamiento locales.
- No se verificó que las relaciones y restricciones del esquema remoto coincidan con las migraciones locales. Los cambios manuales del Dashboard pueden diferir del historial de migraciones.
- No se cargaron imágenes a Supabase Storage. La base contiene rutas a archivos de la aplicación.

### Qué significa la conexión pública

La vitrina solicita los datos de productos a la API del proyecto Supabase. Supabase responde con los registros que la aplicación puede consultar. Las imágenes se descargan desde las rutas guardadas en cada producto. Una clave publicable identifica la aplicación en estas solicitudes. Las claves privadas y contraseñas no deben incorporarse al navegador.

El error 401 observado anteriormente ya no apareció en las últimas consultas de lectura. La prueba de lectura no verifica el inicio de sesión ni la escritura administrativa.

## Próximas tareas

1. La integración de Auth en la aplicación sigue pendiente. El responsable de esa integración deberá confirmar el inicio y cierre de sesión con la cuenta existente y el comportamiento de `/admin`.
2. Verificar el esquema remoto y su correspondencia con las migraciones locales, incluidas relaciones entre promociones y perfumes. Evitar reejecutar la importación sobre datos existentes sin revisar los cambios.
3. Comprobar una lectura real de los 13 perfumes desde la aplicación y que el selector, las fichas, imágenes y video funcionen en móvil y escritorio.
4. Conectar el panel a la persistencia real de productos y promociones. Quedan pendientes las operaciones de creación, edición y borrado, la gestión de asociaciones y el tratamiento de errores. La carga de imágenes a Storage también está pendiente si se decide incorporarla.
5. Verificar las condiciones de promociones, incluida la cantidad mínima. La vitrina actual muestra descuentos a productos seleccionados sin comprobar una compra mínima.
6. Confirmar disponibilidad, marcas, precios y fichas con el propietario. Las familias son clasificaciones editoriales y las etiquetas de acordes no son porcentajes medidos.
7. Probar cambios desde dos navegadores cuando exista edición remota. Revisar errores y estados de carga.
8. Preparar commits, publicar la rama y abrir el PR cuando el propietario lo autorice. Revisar el despliegue antes de publicar la vitrina.

## Cómo retomar

Leer este archivo, `README.md` y `docs/migracion-supabase.md`. Ejecutar `git status`, `npm run test:catalog` y `npm run build`. No asumir que la conexión remota funciona porque la compilación sea correcta. Consultar al propietario sobre cambios remotos posteriores a esta nota.

## Última verificación

La compilación y `npm run test:catalog` finalizaron correctamente. Las consultas públicas de la vitrina respondieron HTTP 200. No se realizaron pruebas de sesión ni de escritura. Las variables de aplicación existentes son `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. La aplicación no debe depender de las credenciales de demostración para el flujo remoto.
