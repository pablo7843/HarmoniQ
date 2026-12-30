<div align="center">

![HarmoniQ](.github/banner.svg)

**Busca una canción, escucha un fragmento, guárdala en una playlist y lee su letra. Sin cuentas.**

[Abrir la web](https://harmoni-q.vercel.app) · [English](README.md)

</div>

![Inicio](.github/home.jpg)

## Qué hace

- **Busca** canciones en el catálogo de iTunes y reproduce fragmentos de 30 segundos con reproductor propio y cola.
- **Playlists** guardadas en tu navegador: crear, renombrar, borrar y ordenar.
- **Comparte** una playlist con un enlace. Solo lleva el nombre y los identificadores, así que las canciones siempre se piden a Apple.
- **Letra** de cada canción, de [LRCLIB](https://lrclib.net).
- En español, inglés y valenciano.

![Búsqueda y reproductor](.github/search.jpg)
![Una playlist](.github/playlist.jpg)

## Cómo está hecho

React, TypeScript y Vite. No hay servidor propio ni claves: el navegador habla con la API pública de búsqueda de iTunes y con LRCLIB.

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
- Las letras no van sincronizadas y las aporta la comunidad de LRCLIB.

Fragmentos cortesía de iTunes. Las letras son de sus autores. Código con [licencia MIT](LICENSE).

De [Pablo Climent](https://pcliment.is-a.dev/).
