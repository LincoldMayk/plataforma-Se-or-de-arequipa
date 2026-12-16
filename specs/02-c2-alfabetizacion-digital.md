# Especificación C2: Alfabetización Digital
- **RF08 Recursos Digitales:** Publicación y consulta de materiales educativos, guías TIC y actividades de capacitación.
- **Criterio 11 (Caché):** Respuestas cacheadas en Redis (`TTL=300s`) e invalidación automática en `POST`, combinadas con cabecera HTTP `Cache-Control: public, max-age=300, s-maxage=300` para Cloudflare CDN.