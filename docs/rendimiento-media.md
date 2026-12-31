# Rendimiento de videos del carrusel

## Política de publicación

- El carrusel monta un solo video activo por vez. Mantener `preload="metadata"`, `muted`, `playsInline` y autoplay, respetando `prefers-reduced-motion`; no precargar todos los slides.
- Cada video activo tiene un poster WebP pequeño para mostrar la composición de inmediato mientras el navegador inicializa y decodifica el MP4.
- Los URL MP4 llevan `?v=2` para evitar que un navegador o CDN reutilice una copia anterior después de la recompresión. Incrementar la versión si se vuelve a reemplazar el contenido.
- Las fuentes originales están en la raíz del proyecto y se conservan sin cambios. Los archivos servidos por Vite están en `public/videos/`.

## Perfil usado en la optimización

FFmpeg portable (fuera del repositorio), libx264, CRF 22, preset `slow`, 24 fps conservados, `yuv420p`, sin pista de audio y `+faststart`. Se mantuvo la resolución de cada fuente para priorizar fidelidad visual; los videos Night Out, que ya estaban en 720p, conservan ese tamaño.

Los nueve MP4 referenciados por `FeaturedCarousel` pasaron de aproximadamente **43,2 MiB a 28,8 MiB** (alrededor de **33% menos**). La comparación VMAF quedó entre **94,1 y 97,1**; también se revisaron cuadros lado a lado en PC y móvil. Los nueve posters suman unos **243 KiB**.

El archivo `odyssey-bahamas.mp4` se conserva en `public/videos/` porque no forma parte del carrusel actual; no se descarga al navegar por los slides actuales. Su limpieza es opcional y debe tratarse aparte.

## Mantenimiento y verificación

`npm run test:media` comprueba que las rutas de video/poster declaradas en `FeaturedCarousel.tsx` existan, que cada MP4 activo pese como máximo 4,5 MiB, que su total no supere 30 MiB y que cada poster no supere 300 KiB. Ejecutarlo junto con `npm run test:catalog` y `npm run build` antes de publicar cambios de vitrina.

Al agregar o reemplazar un clip:

1. Conservar su fuente original fuera de `public/`.
2. Exportar sin audio, con resolución y 24/30 fps acordes al destino, H.264 `yuv420p` y `+faststart`.
3. Generar posters WebP PC/móvil representativos y mantenerlos por debajo del presupuesto del test.
4. Inspeccionar fotogramas del original y del candidato en el tamaño real de la app; verificar espiral, frasco y legibilidad.
5. Actualizar los mapas `pc`, `mobile`, `posterPc` y `posterMobile`, incrementar `?v=2` para invalidar cachés y correr `npm run test:media`.

No se agregó FFmpeg como dependencia del proyecto. El binario portátil se descargó de un build enlazado desde ffmpeg.org, se validó con SHA-256 y se usó desde la carpeta temporal aprobada.