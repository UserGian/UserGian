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
- `assets/js/main.js` — catálogo, filtros, bolsa de compra (guardada en `localStorage`), menú móvil y animaciones.

## Personalizar
- **Productos:** edita el array `PRODUCTS` en `assets/js/main.js` (nombre, línea, precio, colores, etiqueta).
- **Fotografías:** los bloques de color son provisionales. Para productos, añade `image: "assets/img/foto.jpg"` a cada producto. Para el resto de secciones, pon `style="background-image:url('assets/img/foto.jpg')"` en el elemento `.tone` y borra el `<span class="tone__mark">`.
- **Pago y newsletter:** son simulados; conéctalos a tu plataforma (Shopify, Stripe, Mailchimp, etc.).
