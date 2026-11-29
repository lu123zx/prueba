# Figal Rent a Car — sitio web

Sitio estático de Figal Rent a Car (Punta Arenas), construido a partir del diseño de Google Stitch.

## Páginas
| Ruta | Web | Móvil |
|---|---|---|
| Inicio | `/` | `/m` |
| Flota | `/flota` | `/m/flota` |
| Ficha de vehículo | `/ficha` | `/m/ficha` |
| Cotizador | `/cotizar` | `/m/cotizar` |
| Solicitud enviada | `/exito` | `/m/exito` |

`assets/device.js` redirige automáticamente a la versión móvil (≤767 px) o web.
`assets/app.js` conecta la navegación, el formulario del inicio, el cotizador y la ficha.

## Deploy
Vercel, sin build (HTML estático). Cada push a `main` publica una nueva versión.
