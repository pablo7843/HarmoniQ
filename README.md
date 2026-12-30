<div align="center">

![HarmoniQ](.github/banner.svg)

**Search a song, hear a preview, save it in a playlist and read the lyrics. No accounts.**

[Open the app](https://harmoni-q.vercel.app) · [Español](README.es.md)

</div>

![Home](.github/home.jpg)

## What it does

- **Search** songs in the iTunes catalogue and play 30-second previews in its own player, with a queue.
- **Playlists** kept in your browser: create, rename, delete, reorder.
- **Share** a playlist with a link. It only carries the name and the song ids, so the songs are always fetched from Apple.
- **Lyrics** for each song, from [LRCLIB](https://lrclib.net).
- Spanish, English and Valencian.

![Search and player](.github/search.jpg)
![A playlist](.github/playlist.jpg)

## How it is built

React, TypeScript and Vite. There is no backend and there are no keys: the browser talks to the public iTunes Search API and to LRCLIB.

This is a rewrite of my final project for the Web Application Development diploma (DAW), which used a hosted database and a paid third-party API and stopped working.

## Run it

Needs Node 22.18 or later.

```bash
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` checks types and builds.

## Limits

- Previews only; each song links to Apple Music for the full version.
- Playlists live in one browser. Clearing its data deletes them.
- Lyrics are not synced, and are contributed by the LRCLIB community.

Previews provided courtesy of iTunes. Lyrics belong to their authors. Code under the [MIT license](LICENSE).

By [Pablo Climent](https://pcliment.is-a.dev/).
