# BombuShop

Vitrina digital de perfumes en React, Vite, TypeScript y Tailwind CSS.

## Requisitos

- Node.js 20.19+ o 22.12+
- npm

## Desarrollo local

```bash
npm install
npm run dev
```

Vite mostrará la dirección local en la terminal (normalmente `http://localhost:5173`).

## Compilar para publicación

```bash
npm run build
npm run preview
```

La compilación queda en `dist/`. El catálogo actual contiene 17 perfumes preparados desde `catalogo/catalogo_perfumes_bombu.csv`; las fichas, precios y disponibilidad deben validarse con el cliente antes de una publicación comercial. En Windows, si PowerShell bloquea `npm.ps1`, usar `npm.cmd run build`, `npm.cmd run test:catalog` y `npm.cmd run test:media`.

## Panel administrador y Supabase

Sin `VITE_SUPABASE_URL` configurada, la aplicación usa la vista previa local y `/admin` funciona en modo demostración con almacenamiento del navegador. Las credenciales locales por defecto son `admin` / `bombu-demo`; se pueden cambiar en `.env.local` usando `VITE_ADMIN_USER` y `VITE_ADMIN_PASSWORD`. Sirven solo para la demo y se incluyen en el frontend.

Con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` configuradas, la vitrina lee el catálogo desde Supabase y `/admin` usa Supabase Auth. El panel remoto permite crear, editar, cambiar estado y eliminar perfumes, guardar promociones y subir imágenes al bucket `Perfumes` de Supabase Storage. Nunca uses `service_role` ni claves privadas en el navegador ni las incluyas en Git.

Las políticas RLS de tablas y Storage están configuradas en Supabase para lectura pública y escritura solo al administrador autenticado, y las 13 imágenes del catálogo están en el bucket `Perfumes`. El repositorio registra ese estado en `supabase/migrations/202612290001_align_promotion_perfumes.sql`, `202612290002_rls_policies.sql` y `202612290003_storage_perfumes.sql`; el detalle de lo aplicado en remoto está en `docs/migracion-supabase.md`.

En la fase de prototipo también se incorporó una ilustración editorial original de Odyssey BA HA MAS de Armaf y un gráfico de acordes de intensidad relativa. El gráfico es orientativo; tanto el precio de muestra como el perfil deberán validarse con el cliente antes de una publicación comercial. El prompt propuesto para el nuevo logotipo está en `docs/logo-prompt.md`.

## Estructura

- `src/App.tsx`: página, filtros, detalle, navegación y acceso remoto a `/admin`.
- `src/components/`: carrusel, tarjeta de perfume, arte, notas, panel administrador y componentes modulares en `src/components/admin/`.
- `src/data/`: tipos del dominio (`perfumes.ts`), vista previa local generada, mapeo de filas y acceso a Supabase.
- `src/lib/supabaseClient.ts`: cliente Supabase y mensajes de error de Auth/escritura.
- `src/styles.css` y `src/styles/admin.css`: estilos responsivos de la vitrina y del panel.
- `supabase/migrations/`: esquema, regularización, RLS y Storage del proyecto.
- `catalogo/`: CSV y fotos fuente; `public/`: imágenes, video y assets servidos por la vitrina.
- `scripts/`: preparación y verificación del catálogo.
- `docs/`: contexto de continuidad, migración a Supabase, rendimiento de medios (`rendimiento-media.md`), plan de desarrollo (`plan-de-desarrollo.md`), SQL de importación inicial y capturas de referencia en `docs/referencia/`.

Las variables para servicios externos se documentan en `.env.example`. Nunca agregues secretos a Git; usa `.env.local` para desarrollo y la configuración segura del proveedor al publicar.
