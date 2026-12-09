# Arcadio Sierra Díaz · Sitio de libros

Sitio estático (Next.js con `output: "export"`) para leer en línea y descargar los libros del autor.

## Desarrollo

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm build     # genera la carpeta out/ (HTML estático listo para publicar)
```

## Lector de libros

La página "Leer" usa el visor oficial de PDF.js (v6.5.438, versión *legacy* para celulares antiguos), copiado en
`public/pdfjs/` desde https://github.com/mozilla/pdf.js/releases. Para actualizarlo, reemplazar esa carpeta con
`build/` y `web/` del zip nuevo (sin los archivos `.map`, `debugger.*` ni el PDF de ejemplo).
La configuración (español, sin herramientas de edición) vive en `src/components/Reader.tsx`.

El botón **Lectura nocturna** usa los colores de página de PDF.js (`forcePageColors`): el papel pasa a azul muy oscuro
y el texto a gris claro, también en las páginas escaneadas. La elección se guarda en el navegador (`reader:night`) y al
cambiarla el visor se reinicia en la misma página.

## Agregar un libro

1. Copiar el PDF a `public/libros/<slug>.pdf` y la portada a `public/portadas/<slug>.jpg`.
2. Agregar (o completar) la entrada en `src/data/books.ts`. Un libro sin `pdf` se muestra como "Próximamente".
3. Para mostrarlo en "Recién agregados" de la página principal, poner su slug al principio de `RECENT_SLUGS`
   (en el mismo archivo) y quitar el último, de modo que queden cuatro.
4. `pnpm build` y volver a publicar.

La búsqueda (la de la portada y la de la biblioteca) encuentra un libro por su título, subtítulo, reseña o capítulos,
sin importar tildes ni mayúsculas. También funciona con un enlace: `https://manantialesdelreino.com/?q=profecía`.

## Agregar una enseñanza en video

Agregar el video (id de YouTube, título y fecha) en `src/data/videos.ts`. El primero de la lista es el que aparece en el reproductor grande.

## Publicar

Publicado en Cloudflare Workers como archivos estáticos (gratis y sin límite de visitas), configuración en
`wrangler.jsonc`: https://manantialesdelreino.com (también www.)

```bash
pnpm build && npx wrangler@4 deploy   # Wrangler 4 necesita Node >= 22.12
```

La dirección anterior en Netlify (https://manantialesdelreino.netlify.app) ya no publica desde este repositorio: solo
redirige a https://manantialesdelreino.com.

Otras opciones:

La carpeta `out/` es HTML puro: sirve en cualquier hosting.

- **Vercel (gratis):** subir este directorio a un repositorio de GitHub e importarlo en https://vercel.com/new
  (detecta Next.js solo). También: `npx vercel` desde esta carpeta.
- **HostGator:** subir el *contenido* de `out/` a `public_html/` por el administrador de archivos o FTP.

En todos los casos se puede conectar después un dominio propio.
