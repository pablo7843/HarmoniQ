<div align="center">

![HarmoniQ](.github/banner.svg)

**Una gramola en pixel art: pon los éxitos de cualquier país, rebusca entre vinilos y regala una cinta. Sin cuentas.**

[Abrir la web](https://harmoni-q.vercel.app) · [English](README.md)

</div>

![La gramola con una canción puesta](.github/home.jpg)

## Qué hace

- **Gramola**: elige un disco entre los más vendidos de iTunes o echa una moneda y que salga uno al azar. Las luces y el ecualizador siguen la música.
- **Mapa mundial**: pincha un país y sus éxitos se cargan en la gramola.
- **Artistas y álbumes**: cada discografía, en una estantería de vinilos.
- **Mixtapes**: graba un casete con caras A y B, título y dedicatoria, y regálalo con un enlace.
- **Busca** canciones en el catálogo de iTunes y reproduce fragmentos de 30 segundos con reproductor propio y cola.
- **Playlists** guardadas en tu navegador: crear, renombrar, borrar y ordenar.
- **Comparte** una playlist con un enlace. Solo lleva el nombre y los identificadores, así que las canciones siempre se piden a Apple.
- **Letra** de cada canción, de [LRCLIB](https://lrclib.net).
- En español, inglés y valenciano.

![Mapa mundial](.github/map.jpg)
![Una estantería de vinilos](.github/shelf.jpg)
![La cinta, tal como la ve quien la recibe](.github/mixtape.jpg)

## Cómo está hecho

React, TypeScript y Vite. No hay servidor propio ni claves: el navegador habla con los servicios públicos de iTunes (búsqueda, fichas y listas de éxitos) y con LRCLIB.

Cada cinta viaja entera en su enlace, detrás de la `#`, que los navegadores no envían al servidor. No se guarda nada, pero quien tenga el enlace puede leer la dedicatoria.

Es la reescritura de mi proyecto de fin de ciclo de DAW, que usaba una base de datos alojada y una API de terceros de pago y dejó de funcionar.

## Ponerlo en marcha

Necesita Node 22.18 o posterior.

```bash
npm install
npm run dev
```

`npm test` pasa las pruebas y `npm run build` comprueba los tipos y compila.

## Límites

- Solo fragmentos; cada canción enlaza a Apple Music para oírla entera.
- Las playlists viven en un navegador. Si borras sus datos, se pierden.
- Algunos países no tienen lista de éxitos en iTunes; en el mapa salen oscuros.
- Las letras no van sincronizadas y las aporta la comunidad de LRCLIB.

Fragmentos cortesía de iTunes. Las letras son de sus autores y las portadas, de sus propietarios. Código con [licencia MIT](LICENSE).

De [Pablo Climent](https://pcliment.is-a.dev/es/).
