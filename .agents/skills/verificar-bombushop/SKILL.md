---
name: verificar-bombushop
description: Verifica seguridad de acceso sin sesión admin, filtros combinados, badges de los cuatro estados, enlace de WhatsApp y diseño móvil en BombuShop. Usar antes de dar por lista una entrega, PR o cambio en vitrina, Auth, RLS o /admin.
---

# Verificación de BombuShop

Ejecutá esta lista de comprobación sin exponer claves de `.env.local` ni modificar datos reales de producción. Antes de empezar, revisá `docs/CONTEXTO_PROYECTO.md` para distinguir el modo local (prototipo) del modo remoto (Supabase).

## 0. Comprobaciones base del repositorio

1. Correr `npm run test:catalog` y `npm run build` para confirmar integridad del catálogo e imágenes locales y compilación TypeScript/Vite.
2. Confirmar que el código cliente (`src/`) solo referencia `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (nunca `service_role` ni contraseñas hardcodeadas).

## 1. Bloqueo sin sesión de administrador (Catálogo y Storage)

1. Sin iniciar sesión en Supabase Auth (petición anónima con la clave publicable o sesión cerrada):
   - Intentar `INSERT`, `UPDATE` y `DELETE` sobre `perfumes`, `promotions` y `promotion_perfumes`.
   - Intentar subir, sobrescribir o borrar un archivo en el bucket de imágenes de Supabase Storage.
   - **Criterio PASS:** todas las escrituras son rechazadas por RLS/Storage (HTTP 401/403 o error de permisos), mientras que `SELECT` público funciona.
2. En la interfaz `/admin`:
   - Verificar que con Supabase configurado (`remoteConfigured`) no permita editar/guardar ni subir fotos sin sesión válida de administrador y no dependa de credenciales de demostración ni de `localStorage` para simular cambios remotos.
   - Si la integración Auth o Storage remoto aún está marcada como pendiente en `docs/CONTEXTO_PROYECTO.md`, reportar explícitamente el estado real (`PENDIENTE` / `BLOQUEADO`) sin darlo por probado.

## 2. Filtros combinados (Tono, Estado y Texto)

1. En `src/App.tsx` (y en la vitrina renderizada), probar combinaciones activas simultáneas de:
   - **Tono** (familia olfativa),
   - **Estado / Disponibilidad** (`Todos`, `Disponibles`, `Próximos ingresos` o estados equivalentes),
   - **Texto** en el buscador (por nombre del perfume y por marca, sin sensibilidad a mayúsculas/tildes si aplica).
2. Confirmar que cambiar un filtro no reinicia ni ignora los demás filtros activos, que el listado se actualiza en tiempo real y que al no haber coincidencias se muestra el estado vacío esperado.

## 3. Badges de los cuatro estados

1. Comprobar que los cuatro estados del catálogo (`Disponible`, `Sin stock`, `En camino`, `Próximamente`) se rendericen correctamente en `src/components/PerfumeCard.tsx` (y en el detalle / `/admin` cuando corresponda), incluyendo datos mapeados desde Supabase (`src/data/catalogMapping.ts`).
2. Verificar que cada estado tenga su badge visible con clase y color/distinción propia (`available`, `out-of-stock`, `incoming`, `soon`) y que `Sin stock` conserve su tratamiento visual diferenciado.

## 4. Enlace de WhatsApp (`wa.me`)

1. Abrir el detalle de un perfume (con nombre y volumen en `ml`) e inspeccionar el botón/enlace de WhatsApp:
   - Verificar que apunte a `https://wa.me/<NUMERO>?text=...` con número válido y `encodeURIComponent`.
   - Verificar que el texto decodificado incluya el nombre del perfume y su volumen (`ml`), acorde al formato del plan:
     `Hola, vi el perfume [Nombre] ([Volumen]ml) en BombuShop y quería consultar por él.`
   - Confirmar que los caracteres especiales, espacios y tildes queden correctamente codificados en la URL.

## 5. Visualización en móvil

1. Probar la vitrina en anchos móviles (`375px` y `390px` de ancho, con DevTools o navegador):
   - Sin scroll horizontal inesperado (`overflow-x`).
   - Tarjetas de catálogo, imágenes (`public/catalogo/`, `public/products/`), badges y precios legibles y sin recortes.
   - Barra de filtros (tono, estado, búsqueda), `FeaturedCarousel` (incluyendo video/imágenes), modal de detalle y panel `/admin` utilizables con toque y foco visible.

## Formato del reporte

Reportar cada uno de los 5 puntos con estado (`PASS`, `FAIL` o `PENDIENTE`), archivo/línea involucrada y evidencia observada (comandos, respuestas HTTP o inspección de pantalla).
