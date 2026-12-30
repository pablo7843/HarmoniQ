<div align="center">

![HarmoniQ](.github/banner.svg)

**A pixel art jukebox: play the hits of any country, dig through records and give away a mixtape. No accounts.**

[Open the app](https://harmoni-q.vercel.app) · [Español](README.es.md)

</div>

![The jukebox playing a song](.github/home.jpg)

## What it does

- **Jukebox**: pick a record from the iTunes top songs, or drop a coin for a random one. The lights and the equalizer follow the music.
- **World map**: click a country and its hits load into the jukebox.
- **Artists and albums**: each discography on a shelf of records.
- **Mixtapes**: record a cassette with sides A and B, a title and a dedication, and give it away with a link.
- **Search** songs in the iTunes catalogue and play 30-second previews in its own player, with a queue.
- **Playlists** kept in your browser: create, rename, delete, reorder.
- **Share** a playlist with a link. It only carries the name and the song ids, so the songs are always fetched from Apple.
- **Lyrics** for each song, from [LRCLIB](https://lrclib.net).
- Spanish, English and Valencian.

![World map](.github/map.jpg)
![A shelf of records](.github/shelf.jpg)
![A mixtape someone receives](.github/mixtape.jpg)

## How it is built

React, TypeScript and Vite. There is no backend and there are no keys: the browser talks to Apple's public iTunes search, lookup and top songs feeds, and to LRCLIB.

A mixtape travels whole inside its link, after the `#`, which browsers do not send to the server. Nothing is stored, but anyone with the link can read the dedication.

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
- Some countries have no iTunes chart; they are dark on the map.
- Lyrics are not synced, and are contributed by the LRCLIB community.

Previews provided courtesy of iTunes. Lyrics belong to their authors, and covers to their owners. Code under the [MIT license](LICENSE).

By [Pablo Climent](https://pcliment.is-a.dev/).
