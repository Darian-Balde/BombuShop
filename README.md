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

La compilación queda en `dist/`. El catálogo actual contiene productos y precios ficticios para presentar el prototipo; se reemplazarán cuando el cliente defina su selección real. Las imágenes del prototipo son ilustraciones temporales creadas para la interfaz.

## Prototipo del panel administrador

Abrí `/admin` para recorrer el acceso y el panel de demostración. Las credenciales locales por defecto son `admin` / `bombu-demo`; se pueden cambiar en `.env.local` usando `VITE_ADMIN_USER` y `VITE_ADMIN_PASSWORD`. Estos valores se incluyen en el frontend y sirven solo para la demo, no para proteger un sitio publicado. El catálogo y las promociones de esta fase se guardan en el almacenamiento local del navegador; la integración con Supabase y la autenticación real quedan para la siguiente fase.

En la fase de prototipo también se incorporó una ilustración editorial original de Odyssey BA HA MAS de Armaf y un gráfico de acordes de intensidad relativa. El gráfico es orientativo; tanto el precio de muestra como el perfil deberán validarse con el cliente antes de una publicación comercial. El prompt propuesto para el nuevo logotipo está en `docs/logo-prompt.md`.

## Estructura inicial

- `src/App.tsx`: página y estado de búsqueda, filtros y detalle.
- `src/data/perfumes.ts`: catálogo temporal y tipos del dominio.
- `src/components/`: tarjeta de perfume e ilustración temporal.
- `src/styles.css`: estilos responsivos y sistema visual inicial.

Las variables para servicios externos se incorporarán en fases posteriores. Nunca agregues secretos a Git; usa `.env.local` para desarrollo y la configuración segura del proveedor al publicar.
