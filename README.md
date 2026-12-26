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

## Estructura inicial

- `src/App.tsx`: página y estado de búsqueda, filtros y detalle.
- `src/data/perfumes.ts`: catálogo temporal y tipos del dominio.
- `src/components/`: tarjeta de perfume e ilustración temporal.
- `src/styles.css`: estilos responsivos y sistema visual inicial.

Las variables para servicios externos se incorporarán en fases posteriores. Nunca agregues secretos a Git; usa `.env.local` para desarrollo y la configuración segura del proveedor al publicar.
