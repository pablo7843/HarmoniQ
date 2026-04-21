<div align="center">

# 🎵 HarmoniQ

### `> STREAMING_PLATFORM_INITIALIZED`

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![Status](https://img.shields.io/badge/Status-Live-00FF41?style=for-the-badge)](https://harmoni-q.vercel.app)

**Plataforma de streaming de música construida con React y Supabase. Focalizada en la gestión de sesiones seguras, reproducción optimizada y una interfaz minimalista.**

[🚀 Ver Demo en Vivo](https://harmoni-q.vercel.app) · [🐛 Reportar Bug](https://github.com/pablo7843/HarmoniQ/issues) · [💡 Solicitar Feature](https://github.com/pablo7843/HarmoniQ/issues)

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
- [Roadmap](#-roadmap)
- [Autor](#-autor)

---

## 📖 Descripción

HarmoniQ es un reproductor web de música que integra una interfaz reactiva con un backend gestionado en la nube. Permite reproducir audio en streaming, gestionar biblioteca de canciones con álbumes y artistas, y mantener una sesión de usuario segura con autenticación mediante Supabase.

El proyecto destaca por su arquitectura modular, el uso de Context API para el estado global del reproductor y Custom Hooks para la lógica de negocio reutilizable.

---

## ✨ Características

- **Streaming de audio** — Reproducción de alta fidelidad sin tiempos de espera.
- **Autenticación segura** — Login/Registro mediante Supabase Auth.
- **Biblioteca personal** — Exploración de canciones, álbumes y artistas.
- **Reproductor dinámico** — Controles de play/pause, volumen, siguiente y anterior.
- **Estado global** — Gestión del reproductor con Context API.
- **Diseño responsive** — Interfaz adaptada a cualquier tamaño de pantalla.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Uso |
|------|-----------|-----|
| **Frontend** | React.js (Hooks + Context API) | UI y gestión de estado |
| **Build Tool** | Vite | Bundler y servidor de desarrollo |
| **Backend / DB** | Supabase (PostgreSQL) | Autenticación y base de datos |
| **Storage** | Supabase Storage | Archivos de audio y metadatos |
| **Styling** | CSS3 Custom Properties | Theming y estilos modulares |
| **Deploy** | Vercel | Hosting en producción |

---

## 🏗️ Arquitectura

```
React (Context API + Hooks)
        │
        ├── AudioContext ──► Estado global del reproductor
        ├── useAudio     ──► Lógica de reproducción
        └── useSupabase  ──► Queries a la base de datos
                │
         Supabase Client
                │
    ┌───────────┴──────────┐
    │                      │
PostgreSQL              Storage
(canciones, usuarios)  (archivos .mp3)
```

---

## 🚀 Instalación

### Prerrequisitos

- Node.js v18+
- Cuenta en [Supabase](https://supabase.com) con un proyecto creado

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/pablo7843/HarmoniQ.git
cd HarmoniQ

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales de Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
```

```bash
# 4. Lanzar en desarrollo
npm run dev
```

La app estará disponible en `http://localhost:5173`

---

## 📂 Estructura del Proyecto

```
HarmoniQ/
├── public/                   # Archivos estáticos
├── src/
│   ├── assets/               # Estilos globales y multimedia
│   ├── components/
│   │   ├── layout/           # Navbar, Sidebar, Player
│   │   ├── player/           # Controles de audio
│   │   └── track/            # Tarjetas de canciones
│   ├── context/
│   │   └── AudioContext.jsx  # Estado global del reproductor
│   ├── hooks/
│   │   ├── useAudio.js       # Lógica de reproducción
│   │   └── useSupabase.js    # Queries a Supabase
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Search.jsx
│   │   └── Library.jsx
│   ├── services/
│   │   └── supabaseClient.js # Configuración del cliente
│   ├── utils/                # Helpers de tiempo y formato
│   ├── App.jsx               # Router y estructura principal
│   └── main.jsx              # Punto de entrada
├── .env.example
├── package.json
└── vite.config.js
```

---

## 🎓 Contexto Académico

Este proyecto es el **Trabajo de Fin de Grado (TFG)** del ciclo formativo de **Desarrollo de Aplicaciones Web (DAW)**. Aplica conocimientos de arquitectura frontend moderna, gestión de estados globales y servicios en la nube.

---

## 📡 Roadmap

- [x] Reproducción de audio en streaming
- [x] Autenticación con Supabase
- [x] Biblioteca de canciones
- [ ] Listas de reproducción personalizadas
- [ ] Búsqueda global por artista
- [ ] Modo offline (PWA)

---

## 👤 Autor

**Pablo Climent**

[![Portfolio](https://img.shields.io/badge/Portfolio-0d1117?style=flat-square&logo=vercel&logoColor=00ff41)](https://portfolio-pablo-five.vercel.app/es/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pabloclimentsanfelix)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/pablo7843)

---

<div align="center">

`HARMONIIQ_SYSTEM: ONLINE` · `ENCRYPTION: AES-256` · `SESSIONS: SECURE`

</div>
