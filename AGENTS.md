# AGENTS.md — BombuShop

## Alcance
- **Qué es:** Vitrina virtual de perfumería (Jujuy) para exhibir catálogo, destacados, promociones, consulta directa por WhatsApp (`wa.me`) y un panel `/admin` minimalista para gestionar productos, estados y promociones.
- **Fuera de alcance:** No implementar carrito de compras, pasarelas de pago, cálculo de envíos, gestión de órdenes ni reseñas de usuarios.

## Stack Tecnológico
- **Frontend:** React + TypeScript + Vite + Tailwind CSS (`src/`).
- **Backend / Datos / Auth / Storage:** Supabase (PostgreSQL con tablas `perfumes`, `promotions`, `promotion_perfumes`; Supabase Auth; Storage para imágenes).
- **Hosting:** Vercel o Render.

## Objetivo de Costo: $0 Mensual
- Mantener toda la infraestructura dentro de *free tiers* y subdominio gratuito. No introducir servicios, APIs ni planes pagos.

## Reglas Obligatorias
1. **Preguntar antes de instalar dependencias o borrar archivos:** No ejecutar `npm install` (ni agregar paquetes) ni eliminar archivos del proyecto sin confirmación explícita del usuario.
2. **Protección de claves y datos remotos:** Nunca copiar ni exponer valores de `.env.local`. En el navegador usar únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (jamás `service_role`). No reejecutar importaciones o resets destructivos sobre datos existentes en Supabase sin revisar primero diferencias de esquema.
3. **Continuidad y verificación:** Antes de retomar desarrollo, leer `docs/CONTEXTO_PROYECTO.md`, `README.md` y `docs/migracion-supabase.md`. Verificar cambios con `npm run test:catalog`, `npm run build` y la skill `.agents/skills/verificar-bombushop/SKILL.md` (no asumir que una compilación exitosa valida Auth ni escritura remota).
