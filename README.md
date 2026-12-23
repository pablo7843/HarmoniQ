<div align="center">
<a href="https://pcliment.is-a.dev/"><img src=".github/banner.svg" alt="HarmoniQ: un boton de play junto a un ecualizador que baila, con notas musicales" width="100%"></a>
</div>

<div align="center">

# 🎵 HarmoniQ

### `> MUSIC_LIBRARY_INITIALIZED`

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Create React App](https://img.shields.io/badge/CRA-09D3AC?style=for-the-badge&logo=createreactapp&logoColor=white)](https://create-react-app.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://harmoni-q.vercel.app)

**Aplicación web de música hecha con React y Supabase: busca canciones, organízalas en listas de reproducción y escúchalas con el reproductor integrado de Spotify. Proyecto de fin de ciclo (DAW).**

[🚀 Ver Demo](https://harmoni-q.vercel.app) · [🐛 Reportar Bug](https://github.com/pablo7843/HarmoniQ/issues)

</div>

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura](#-arquitectura)
- [Instalación](#-instalación)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Contexto Académico](#-contexto-académico)
- [Autor](#-autor)

---

## 📖 Descripción

HarmoniQ permite buscar canciones a través de una API de Spotify (vía RapidAPI), guardarlas en listas de reproducción propias y reproducirlas mediante el **reproductor embebido de Spotify**. La búsqueda de letras usa la misma API. La autenticación y el almacenamiento de las listas se gestionan con **Supabase**.

> La reproducción se hace con el *embed* oficial de Spotify (iframe), no con archivos de audio propios.

---

## ✨ Características

- **Búsqueda de canciones** por nombre (API de Spotify vía RapidAPI).
- **Listas de reproducción propias** — crear, listar y abrir listas guardadas en Supabase.
- **Guardar canciones** en una lista desde los resultados de búsqueda.
- **Reproductor de Spotify** embebido para canciones y listas.
- **Letras** de la canción junto al reproductor.
- **Autenticación** con Supabase (registro, login, logout).
- **Multiidioma** ES / EN / VAL con `react-intl`.
- **Diseño responsive** con navegación propia (barra superior y vertical).

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Framework** | React 18 (Create React App — `react-scripts`) |
| **Enrutado** | react-router-dom 6 |
| **Backend / Auth** | Supabase (`@supabase/supabase-js` + REST por `fetch`) |
| **API de música** | Spotify Web API vía RapidAPI (búsqueda y letras) |
| **Reproducción** | Spotify Embed (iframe) |
| **i18n** | react-intl (ES / EN / VAL) |
| **UI** | CSS propio · FontAwesome |
| **HTTP** | `fetch` · axios |
| **Deploy** | Vercel |

---

## 🏗️ Arquitectura

```
Navegador (React SPA — CRA)
   │
   ├── Búsqueda ───────────► RapidAPI (Spotify Web)
   ├── Letras ─────────────► RapidAPI (track_lyrics)
   ├── Reproducción ───────► Spotify Embed (iframe)
   │
   └── Auth + Playlists ───► Supabase
                              ├── Auth (/auth/v1)
                              └── RPC: get_playlists, create_playlist_table
```

Rutas principales: `/`, `/home`, `/login`, `/register`, `/search`, `/playlists`, `/playlist/:playlistId`, `/favorites/:playlistName`, `/favorites/:playlistName/:songId/:songTitle` (letras) y 404.

---

## 🚀 Instalación

### Prerrequisitos
- Node.js 18+
- Un proyecto de Supabase
- Una clave de RapidAPI con acceso a una API de Spotify Web

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/pablo7843/HarmoniQ.git
cd HarmoniQ

# 2. Instalar dependencias
npm install

# 3. Guardar la clave de RapidAPI (el archivo no se sube a Git)
echo "RAPIDAPI_KEY=tu_clave" > .env

# 4. Arrancar en desarrollo (http://localhost:3000)
npx vercel dev

# 5. Build de producción
npm run build
```

Con `npm start` la web funciona, pero sin búsqueda ni letras: esas dos pasan por la función `api/spotify.js`, que necesita `vercel dev`. En Vercel, la clave va en la variable de entorno `RAPIDAPI_KEY`.

> 🔐 **Seguridad:** la clave de RapidAPI solo existe en el servidor. La de Supabase que aparece en el cliente es la pública (`anon`); lo que protege los datos son las políticas RLS de la base.

---

## 📂 Estructura del Proyecto

```
HarmoniQ/
├── public/
├── src/
│   ├── App.js · index.js
│   ├── login.jsx · register.jsx
│   ├── components/
│   │   ├── supaClient.js · http.js · GenericSupabase.js   # Supabase
│   │   ├── users.js                                        # login/registro/logout
│   │   ├── search/          # búsqueda de canciones
│   │   ├── songCards/       # tarjetas + guardar en playlist
│   │   ├── playlists/       # crear y listar playlists
│   │   ├── playlist/        # reproductor de una playlist
│   │   ├── lyricsPage/      # letras + reproductor
│   │   ├── home/ · menu/ · navVertical/ · footer/ · slider/
│   │   └── languages/       # messages_es / _en / _val + selector
│   └── *.css
└── package.json
```

---

## 🎓 Contexto Académico

Proyecto de fin de ciclo del **Grado Superior de Desarrollo de Aplicaciones Web (DAW)**.

---

## 👤 Autor

**Pablo Climent**

[![Portfolio](https://img.shields.io/badge/Portfolio-0d1117?style=flat-square&logo=vercel&logoColor=00ff41)](https://pcliment.is-a.dev/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pabloclimentsanfelix)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/pablo7843)

---

<div align="center">

`HARMONIQ: ONLINE` · `AUTH: SUPABASE` · `i18n: ES | EN | VAL`

</div>
