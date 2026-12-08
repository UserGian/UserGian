# Athloire — Sitio web

Web estática (HTML, CSS y JavaScript, sin dependencias) para **Athloire**, marca de ropa deportiva de lujo.

## Ver la web
Abre `index.html` en el navegador, o sirve la carpeta:

```bash
python3 -m http.server 8000
```

## Estructura
- `index.html` — página: anuncio, cabecera, hero, valores, colecciones, tienda, historia, lookbook, testimonios, newsletter y pie.
- `assets/css/styles.css` — estilos (la paleta y las tipografías están en `:root`).
- `assets/img/` — logotipos y fotos de las prendas (recortadas de los moodboards de Athloire).
- `assets/js/main.js` — catálogo, filtros, bolsa de compra (guardada en `localStorage`), menú móvil y animaciones.

## Identidad
- Colores: verde Gunmetal `#1D2E28` y crema Lemon chiffon `#F7EFCA` (variables en `:root`).
- Tipografías: Bodoni Moda (estilo Didot) para títulos y Lora para el texto.
- Logotipo «ATHLOIRE · A luxury feeling» en `assets/img/logo2-dark.png` y `assets/img/logo2-light.png`.

## Personalizar
- **Productos:** edita el array `PRODUCTS` en `assets/js/main.js`. Los **precios son provisionales**.
- **Fotos:** las imágenes son recortes de los moodboards y diseños de Athloire (prefijos `p-` producto, `c-` colecciones, `d-` detalles). Cuando tengas fotos reales, sustituye el archivo en `assets/img/` con el mismo nombre.
- **Pago y newsletter:** son simulados; conéctalos a tu plataforma (Shopify, Stripe, Mailchimp, etc.).
