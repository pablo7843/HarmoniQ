# 🎵 HarmoniQ | Web Music Reproducer

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Status-Work_in_Progress-orange?style=for-the-badge" alt="Status" />
</p>

**HarmoniQ** es un reproductor de música basado en web diseñado para ofrecer una experiencia de streaming fluida, minimalista y eficiente. Este proyecto integra una interfaz reactiva con un backend escalable para la gestión de contenido multimedia.

---

## 🎓 Proyecto Académico
Este repositorio contiene el **Proyecto Final de Grado (TFG)** para el ciclo formativo de **Desarrollo de Aplicaciones Web (DAW)**. En él se aplican los conocimientos avanzados de arquitectura frontend, gestión de estados globales y servicios en la nube.

## 🚀 Características

* **Streaming de Audio:** Reproducción de alta fidelidad sin tiempos de espera excesivos.
* **Gestión con Supabase:** Almacenamiento de archivos de audio y metadatos (artistas, álbumes) centralizado.
* **Interfaz Minimalista:** Diseño enfocado en la usabilidad y el rendimiento visual.
* **Controles Dinámicos:** Manejo de reproducción, volumen y navegación entre pistas de forma intuitiva.

## 🛠️ Stack Tecnológico

| Módulo | Tecnología |
| :--- | :--- |
| **Frontend** | React.js (Hooks & Context API) |
| **Backend / DB** | Supabase (PostgreSQL + Storage) |
| **Styling** | CSS3 Custom Properties (Theming) |
| **Build Tool** | Vite |

---

## 📦 Instalación y Configuración

Sigue estos pasos para desplegar el entorno de desarrollo localmente:

### 1. Clonar el repositorio
```bash
git clone [https://github.com/pablo7843/HarmoniQ.git](https://github.com/pablo7843/HarmoniQ.git)
cd HarmoniQ
```
### 2. Instalar dependencias

```bash
npm install
```

3. Variables de Entorno
Crea un archivo .env en la raíz del proyecto y añade tus credenciales:

Fragmento de código
```bash
VITE_SUPABASE_URL=tu_proyecto_url
VITE_SUPABASE_ANON_KEY=tu_clave_anonima
cd HarmoniQ
```

4. Lanzar Aplicación
```bash
npm run dev
```

## 📂 Estructura del Proyecto

```text
HarmoniQ/
├── public/                # Archivos estáticos
├── src/
│   ├── assets/            # Estilos y multimedia
│   ├── components/        # UI Modular
│   │   ├── layout/        # Navbar, Sidebar, Player
│   │   ├── player/        # Controles de audio
│   │   └── track/         # Tarjetas de canciones
│   ├── context/           # AudioContext.jsx (Estado Global)
│   ├── hooks/             # useAudio, useSupabase
│   ├── pages/             # Home, Search, Library
│   ├── services/          # supabaseClient.js (Configuración)
│   ├── utils/             # Helpers de tiempo y formato
│   ├── App.jsx            # Router y estructura principal
│   └── main.jsx           # Punto de entrada React
├── .env.example           # Plantilla de variables de entorno
├── package.json           # Dependencias y scripts
└── vite.config.js         # Configuración de Vite
```

## 🛡️ Roadmap
- [ ] Listas de reproducción personalizadas.
- [ ] Búsqueda global por artista.
- [ ] Modo offline (PWA).

## ✒️ Autor
* **Pablo** - [pablo7843](https://github.com/pablo7843)

---
<p align="center">Developed with 💚</p>
