# Alexa Giselle · Mis 11 · Fiesta sorpresa

Invitación digital para la fiesta sorpresa de los 11 años de **Alexa Giselle Palacios**.
Estética coquette: moños de satén, encaje, globos rosa y detalles champagne.

## Datos del evento

| | |
| --- | --- |
| Festejada | Alexa Giselle Palacios |
| Motivo | Fiesta sorpresa · 11 años |
| Fecha | Sábado 2 de enero de 2027 |
| Hora | 3:00 p. m. |
| Lugar | Terraza Danay · Calle Niños Héroes #114, Col. Santa Elena, Rincón de Romos, Aguascalientes |
| Anfitriones | Familia Velasco Palacios |
| Dress code | Coquette: moños, encaje y perlas |

La fiesta es **sorpresa**: la portada pide guardar el secreto antes de mostrar la invitación.

## Stack

- [Vite](https://vite.dev/) 8 (solo build y dev server, sin framework)
- HTML, CSS y JavaScript vanilla
- [GSAP](https://gsap.com/) + ScrollTrigger para la entrada, los reveals y el parallax
- Fuentes de Google: Bodoni Moda, Parisienne y Jost

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # compilar a dist/
npm run preview  # servir la build de producción
```

Durante el desarrollo:

- `?preview` salta la portada del sobre (útil para revisar secciones).
- `?preview&static` además desactiva las animaciones (equivale a `prefers-reduced-motion`).

Ambos parámetros son solo atajos de revisión; la invitación funciona igual sin ellos.

## Estructura

```
invitacion-alexa/
├─ index.html              # Toda la página: portada, secciones, arte SVG y textos
├─ src/
│  ├─ styles.css           # Sistema visual completo y responsive
│  └─ main.js              # Sobre de entrada, GSAP, cuenta regresiva, copiar dirección, confeti
├─ public/
│  ├─ alexa-3.jpeg         # Retrato del hero (dentro del arco de globos)
│  ├─ alexa-2.jpeg         # Foto principal de "La festejada" (selfie frente al espejo)
│  ├─ viajando-por-el-mundo.mp3 # Canción de fondo (fragmento de 1:04)
│  ├─ og.jpg               # Imagen para WhatsApp / redes (1200×630)
│  ├─ favicon.svg          # Moño
│  ├─ apple-touch-icon.png # Ícono para iOS / PWA
│  ├─ site.webmanifest     # Manifest de la app instalable
│  ├─ robots.txt           # Bloquea el rastreo (invitación privada)
│  └─ cumple-alexa.ics     # Evento de calendario descargable
├─ referencias/
│  └─ arco-inspiracion.jpeg # Referencia del arco (no se publica)
└─ vite.config.js          # Inyecta la URL absoluta de Open Graph / canonical
```

## Fotos

Las fotos reales están en `public/`:

| Archivo | Uso | Encuadre |
| --- | --- | --- |
| `alexa-3.jpeg` | Retrato del hero, dentro del arco de globos | Vertical, rostro en el tercio superior |
| `alexa-2.jpeg` | Foto principal de la sección "La festejada" | Vertical, cuerpo completo |

La **polaroid** que se superpone en "La festejada" es una tarjeta diseñada con el monograma **XI** y un moño, no una foto. Si quieres poner ahí una tercera foto, agrega el `<img>` dentro de `.photo--small .photo__frame` (el respaldo se oculta solo al cargar la imagen) y ajusta `object-position` en `src/styles.css`.

La imagen `referencias/arco-inspiracion.jpeg` es la referencia del arco que enviaste. No se muestra en la página porque el letrero del arco dice “Happy Birthday Tasha”, de otra celebración; queda guardada como inspiración y no se copia a `dist/`.

Para cambiar el encuadre usa `object-position` en `src/styles.css` (`.hero__portrait-img`, `.photo--main img`).

## Pantalla de carga

Antes del sobre aparece una pantalla de carga a pantalla completa: medallón con el monograma **A**, anillo de texto giratorio (“Alexa Giselle · Mis once años · 02 enero 2027 · Rincón de Romos”), flores flotantes, destellos dorados y una barra de progreso con porcentaje. Al terminar, un iris circular abre el sobre.

La pantalla es real, no un temporizador:

- espera las tipografías (`document.fonts.ready`);
- precarga y decodifica `alexa-3.jpeg` y `alexa-2.jpeg`;
- espera los metadatos de `viajando-por-el-mundo.mp3` (sin descargarla completa).

Duración mínima **1.5 s**, máxima **4.4 s** (si la red es lenta, cierra de todos modos). Los textos del progreso son: “Preparando la sorpresa” → “Colgando los globos” → “Atando los moños” → “Guardando el secreto” → “Todo listo”.

Detalles de implementación:

- Vive dentro del `<dialog>` de la portada para quedar en la capa superior (`top layer`) y cubrir también la tarjeta del sobre.
- Bloquea el scroll con `html.is-booting` y lo libera al terminar.
- Con `prefers-reduced-motion` no hay iris ni partículas: solo un fundido corto.
- Si `main.js` fallara, un script de respaldo retira la pantalla y habilita el botón a los 9 s; sin JavaScript, el `<noscript>` la oculta.
- Si alguien entra antes de tiempo (teclado), `enterInvitation()` retira la pantalla sin dejar la página bloqueada.

Para ajustar tiempos, en `src/main.js`: `MIN_MS` y `MAX_MS`. Los recursos que se esperan están en `withTimeout(...)`; el peso de cada tarea está en `weights`.

## Música

La canción de fondo es **“Viajando por el mundo” de KAROL G & Manu Chao**. El reproductor:

- arranca con el clic de **“Abrir la invitación”** (aprovechando el gesto para que el navegador permita el audio);
- hace un fundido y se detiene a los **1:04**;
- tiene un botón flotante **Música** para pausar, reanudar o volver a escucharla desde el inicio;
- si `public/viajando-por-el-mundo.mp3` no existe, el botón se oculta y la página funciona normal.

El sitio incluye **solo el fragmento de 0:00 a 1:04** en `public/viajando-por-el-mundo.mp3` (1.2 MB, con fundido de entrada y salida). El archivo completo quedó en `referencias/viajando-por-el-mundo-original.mp3` y **no se sube al repositorio** (está en `.gitignore`) para no cargar 6 MB extra.

Si necesitas regenerar el fragmento:

```bash
ffmpeg -i referencias/viajando-por-el-mundo-original.mp3 -t 64 \
  -af "afade=t=in:st=0:d=0.35,afade=t=out:st=61.8:d=2.2" \
  -c:a libmp3lame -b:a 160k public/viajando-por-el-mundo.mp3
```

El reproductor recorta igual a los 1:04, así que también puedes reemplazar el archivo por la canción completa.

Para volver a generar la imagen de Open Graph (`public/og.jpg`) con el mismo estilo, abre una tarjeta 1200×630 con las fuentes del proyecto y captúrala con un navegador headless; el archivo actual ya está listo para usarse.

## Dónde editar el contenido

- **Textos, secciones y datos**: `index.html`.
- **Cuenta regresiva**: atributo `data-countdown="2027-01-02T15:00:00-06:00"` en el bloque `.countdown`.
- **Botón de calendario (Google)**: busca `calendar.google.com` en `index.html`; las fechas están en UTC (`20270102T210000Z/20270103T020000Z`).
- **Archivo .ics**: `public/cumple-alexa.ics` (zona `America/Mexico_City`).
- **Mapa**: enlace `google.com/maps/search` del bloque `.place`.
- **Colores y tipografía**: variables al inicio de `src/styles.css` (el fondo del footer es `--footer-bg`).
- **Música**: `#song` en `index.html`, la ruta del MP3 y el límite `MUSIC_END = 64` en `src/main.js`.

## Despliegue

Es un sitio estático; cualquier hosting sirve (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

1. `npm run build`
2. Publica la carpeta `dist/`.

Para que WhatsApp y las redes muestren la imagen y la URL correctas, define la URL absoluta **antes** de compilar:

```bash
VITE_SITE_URL=https://tu-dominio.com npm run build
```

`vite.config.js` también detecta `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` en Vercel. Si no hay URL, la build avisa con una advertencia y las meta etiquetas quedan con `%SITE_URL%` sin reemplazar.

## SEO y privacidad

La invitación **no se indexa** en buscadores: es una fiesta sorpresa con fotos de una menor y la dirección del evento.

- `<meta name="robots" content="noindex, nofollow, noarchive, noimageindex">`.
- `public/robots.txt` bloquea todo el sitio con `Disallow: /`.
- No hay `sitemap.xml`, para no publicar la URL ni invitarla a Google.
- El repositorio de GitHub también debería quedarse sin enlace público al sitio.

Lo que **sí** se mantiene, porque no depende de los buscadores:

- `title`, `description`, `author` y `lang="es-MX"`.
- Open Graph y Twitter Card completos (`og:image` 1200×630, alt) para que WhatsApp y las redes muestren una vista previa bonita al compartir el enlace.
- `manifest` + `apple-touch-icon` para instalar la invitación en el teléfono.
- `preload` de la foto del hero con `fetchpriority="high"` para el LCP.
- Los datos estructurados `Event` quedan en el HTML por si algún día decides indexar; hoy ningún buscador los usa.

La URL absoluta de `canonical` y `og:url` se inyecta al compilar (`vite.config.js`). Si no defines `VITE_SITE_URL`, esas dos etiquetas conservan `%SITE_URL%`; no afecta la vista previa de WhatsApp, que usa `og:image`, `og:title` y `og:description`.

Si en algún momento quieres que la invitación aparezca en Google:

1. Cambia el `meta robots` a `index, follow`.
2. Vacía `public/robots.txt` o cámbialo a `Allow: /`.
3. Recupera `sitemap.xml` desde el historial de Git y agrega `Sitemap: https://tu-dominio.com/sitemap.xml`.

## Accesibilidad y detalles

- Respeta `prefers-reduced-motion`: sin animaciones ni parallax.
- Navegación por teclado, enlace "Saltar al contenido", foco visible en botones y enlaces.
- La portada es un `<dialog>`; si el navegador no lo soporta, el botón abre la invitación directamente.
- La pantalla de carga anuncia el avance con `role="progressbar"`, `aria-valuenow` y una región `aria-live` que solo cambia cuando cambia el mensaje.
- El botón **Abrir la invitación** permanece deshabilitado hasta que la carga termina, y el foco se coloca ahí al revelar el sobre.
- Botón para copiar la dirección y toast de confirmación.
- La música arranca al abrir el sobre y puede pausarse con el botón flotante; se detiene sola a los 1:04.
