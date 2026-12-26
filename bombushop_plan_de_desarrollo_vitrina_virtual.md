# BombuShop — Plan de Desarrollo y Especificación Técnica (Modo Vitrina Virtual)

## 1. Visión General y Alcance del Proyecto

* **Nombre del Proyecto:** BombuShop
* **Objetivo:** Catálogo web (vitrina virtual) para exhibir perfumes, filtrar por familia olfativa (tono) y consultar disponibilidad en tiempo real, con un panel de administración minimalista para gestión de estados y productos.
* **Modelo Operativo:** Costo mensual **$0** (infraestructura en *free tiers* + subdominio gratuito) y mantenimiento autónomo por el dueño del negocio.
* **Alcance Excluido (Decisión de Diseño):** No incluye carrito de compras, pasarelas de pago, cálculo de envíos, gestión de órdenes ni reseñas de usuarios. La conversión hacia la venta se resuelve opcionalmente mediante redirección directa a WhatsApp (`wa.me`).

---

## 2. Stack Tecnológico ($0 Mensual)

Se prioriza una arquitectura simple, moderna y de bajo mantenimiento:

| Capa | Tecnología | Proveedor / Hosting ($0) | Justificación |
| :--- | :--- | :--- | :--- |
| **Frontend** | React (Vite o Next.js) + Tailwind CSS | Vercel / Render | Interfaz rápida, responsiva (mobile-first) y fácil de mantener. |
| **Backend / API** | Node.js (Express / Fastify o API Routes) | Vercel / Render / Supabase | Lógica ligera para endpoints protegidos del administrador. |
| **Base de Datos** | PostgreSQL | Supabase / Neon (Free Tier) | Base relacional robusta con respaldos y consultas indexadas. |
| **Autenticación** | Supabase Auth / JWT | Supabase (Incluido gratis) | Manejo seguro de sesión para el único usuario administrador. |
| **Almacenamiento** | Storage Bucket / Cloudinary | Supabase Storage / Cloudinary | Alojamiento de imágenes optimizadas sin saturar la base de datos. |
| **Dominio y SSL** | Subdominio gratuito del host | `bombushop.vercel.app` (o similar) | Certificado HTTPS automático sin costo de renovación anual. |

---

## 3. Modelo de Datos (PostgreSQL)

El esquema se reduce a una estructura limpia centrada en el catálogo y los estados de disponibilidad:

```sql
-- 1. Tipo enumerado para los estados de disponibilidad
CREATE TYPE estado_perfume AS ENUM (
  'disponible',
  'sin_stock',
  'proximamente',
  'en_camino'
);

-- 2. Tabla principal de perfumes
CREATE TABLE perfumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(120) NOT NULL,
  marca VARCHAR(100) NOT NULL,
  volumen_ml INTEGER NOT NULL CHECK (volumen_ml > 0),
  tono VARCHAR(50) NOT NULL,               -- Taxonomía cerrada: Amaderado, Cítrico, Dulce, Floral, Especiado, Fresco, Oriental
  notas_olfativas TEXT,                    -- Ej: "Salida: Bergamota; Corazón: Lavanda; Fondo: Vainilla"
  descripcion TEXT,
  precio_referencia NUMERIC(10, 2),        -- Opcional: precio orientativo (NULL si no se desea mostrar)
  imagen_url TEXT NOT NULL,
  estado estado_perfume NOT NULL DEFAULT 'disponible',
  destacado BOOLEAN NOT NULL DEFAULT false,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Índices para acelerar búsquedas y filtros en la vitrina
CREATE INDEX idx_perfumes_tono ON perfumes (tono);
CREATE INDEX idx_perfumes_estado ON perfumes (estado);
CREATE INDEX idx_perfumes_destacado ON perfumes (destacado);

-- 4. Trigger para actualizar automáticamente 'actualizado_en'
CREATE OR REPLACE FUNCTION actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_actualizar_perfumes
BEFORE UPDATE ON perfumes
FOR EACH ROW
EXECUTE FUNCTION actualizar_timestamp();
```

---

## 4. Requerimientos Funcionales

### 4.1. Vitrina Pública (Vista Cliente)
1. **Catálogo Visual:** Grilla responsiva con al menos 20 perfumes iniciales. Cada tarjeta muestra:
   * Fotografía del producto.
   * Marca, nombre y mililitros (`ml`).
   * Etiqueta de **Tono** olfativo.
   * **Badge de Estado** claramente visible con código de color:
     * `Disponible` (Verde / Neutro elegante)
     * `Sin Stock` (Gris / Rojo tenue, con ligero desaturado en la imagen)
     * `En camino` (Ámbar / Naranja)
     * `Próximamente` (Azul / Violeta)
   * Precio de referencia (si está cargado).
2. **Sistema de Filtros Combinables (en tiempo real):**
   * **Por Tono:** Selector o botones de filtro rápido con lista cerrada (evita inconsistencias).
   * **Por Estado:** Filtro para ver todos, solo disponibles, o próximos ingresos (`En camino` / `Próximamente`).
   * **Buscador de texto:** Filtrado instantáneo por nombre del perfume o marca.
3. **Vista de Detalle (Modal o Página):**
   * Al hacer clic en un perfume, se despliega su descripción completa y notas olfativas.
   * **Botón de Consulta Directa (Opcional):** Enlace `https://wa.me/<NUMERO>?text=...` que abre WhatsApp con un mensaje prearmado: *"Hola, vi el perfume [Nombre] ([Volumen]ml) en BombuShop y quería consultar por él."*

### 4.2. Panel de Administración (`/admin`)
1. **Autenticación Segura:**
   * Acceso exclusivo mediante usuario y contraseña para el administrador.
   * Protección de rutas en frontend y validación de token/rol en backend (o políticas RLS en PostgreSQL).
2. **Gestión Rápida de Estados (1-Click Update):**
   * Vista en formato tabla con buscador interno.
   * Selector desplegable (`<select>`) directo en cada fila para cambiar el estado (`Disponible`, `Sin Stock`, `En camino`, `Próximamente`) y guardar al instante sin recargar la página.
3. **CRUD Completo de Perfumes:**
   * **Crear:** Formulario para dar de alta nuevos perfumes (subida de imagen, selección de tono desde lista cerrada, volumen, notas y estado inicial).
   * **Editar:** Modificar cualquier dato del perfume o reemplazar su foto.
   * **Eliminar:** Borrado con confirmación previa.

---

## 5. Seguridad y Mantenimiento ($0)

* **Control de Acceso (RLS / Middleware):** Las operaciones de lectura (`SELECT`) son públicas; las operaciones de escritura (`INSERT`, `UPDATE`, `DELETE`) requieren sesión autenticada del administrador.
* **Prevención de Hibernación (Free Tiers):** En caso de usar proveedores que duermen la base de datos o el servidor tras inactividad (ej. Supabase o Render), configurar un ping periódico gratuito (como Cron-job.org o UptimeRobot) cada 5–10 días para mantener el servicio activo.
* **Respaldos (Backups):** Exportar periódicamente un dump SQL o CSV desde el panel de la base de datos para conservar copia local del catálogo.

---

## 6. Hoja de Ruta de Implementación (8 Días)

### Fase 1: Infraestructura y Base de Datos (Día 1)
* [ ] Crear repositorio en GitHub (`bombushop`).
* [ ] Crear proyecto gratuito en Supabase (PostgreSQL + Auth + Storage).
* [ ] Ejecutar el script SQL de creación de `estado_perfume` y `perfumes`.
* [ ] Crear el bucket público `perfumes-img` para fotos y registrar el usuario administrador.

### Fase 2: Vitrina Pública y Filtros (Días 2–4)
* [ ] Inicializar proyecto frontend (React + Tailwind CSS) y conectar cliente de base de datos/API.
* [ ] Construir componente de tarjeta de perfume (`PerfumeCard`) con badges dinámicos de estado.
* [ ] Implementar barra de filtros (Tono, Estado y Búsqueda por texto) y estado vacío ("No se encontraron perfumes con esos filtros").
* [ ] Crear modal de detalle con notas olfativas y botón de consulta por WhatsApp.

### Fase 3: Panel Administrador (Días 5–7)
* [ ] Crear vista de inicio de sesión (`/login`) y protección de ruta `/admin`.
* [ ] Construir tabla administrativa con cambio rápido de estado (`Disponible` / `Sin Stock` / `En camino` / `Próximamente`).
* [ ] Implementar formulario de creación/edición de perfumes con subida de imagen al bucket.
* [ ] Cargar los primeros 20+ perfumes reales del catálogo.

### Fase 4: Despliegue y Validación Final (Día 8)
* [ ] Desplegar aplicación en Vercel o Render conectada a GitHub.
* [ ] Configurar variables de entorno en producción.
* [ ] Realizar pruebas de seguridad (intentar editar estados sin estar logueado) y pruebas visuales en dispositivos móviles.