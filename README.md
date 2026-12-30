# Pilecola

Aplicación en React para descubrir películas, ver tráilers y guardar favoritas usando la API de [The Movie Database (TMDB)](https://www.themoviedb.org/).

## Funcionalidades

- Inicio con la película destacada de la semana, tráiler y filas de Populares, En cines, Mejor valoradas y Próximamente.
- Ficha de cada película con sinopsis, reparto, reseñas de la comunidad de TMDB y recomendaciones.
- Búsqueda y navegación por géneros con paginación.
- **Inicio de sesión con la cuenta de TMDB**: favoritas, lista de Ver después y calificaciones (1 a 10) se guardan en la cuenta del usuario, no en el navegador.
- **Español e inglés**: la interfaz y los datos de TMDB cambian de idioma (selector ES/EN en el menú). Los textos están en `src/i18n/strings.js`; para sumar un idioma se agrega un bloque ahí y se registra en `LANGUAGES` (`src/i18n/I18nContext.js`).
- **Traducción de reseñas**: las reseñas en otro idioma tienen un botón "Traducir". Se usa el traductor integrado del navegador (Chrome 138+, en el dispositivo) y, si no está disponible, la API gratuita de [MyMemory](https://mymemory.translated.net/) (con límite diario por IP).
- **Dónde verla**: plataformas de streaming, alquiler y compra según el país del navegador (datos de JustWatch vía TMDB).
- **Búsqueda con sugerencias** mientras se escribe.

## Cómo funciona el inicio de sesión

1. La app pide un *request token* a TMDB (`/authentication/token/new`).
2. El usuario aprueba el acceso en `themoviedb.org/authenticate/{token}`.
3. TMDB vuelve a `/auth/callback` y la app crea una sesión (`/authentication/session/new`).

La app solo guarda el `session_id` en `localStorage`. Las contraseñas nunca pasan por Pilecola. Para crear una cuenta, el usuario se registra en [themoviedb.org/signup](https://www.themoviedb.org/signup).

## Instalación

```sh
npm install
npm start
```

Variables de entorno (`.env`):

```
REACT_APP_API_URL=https://api.themoviedb.org/3/
REACT_APP_API_KEY=<tu API key v3 de TMDB>
```

## Despliegue

La app usa rutas del lado del cliente (`/pelicula/:id`, `/auth/callback`, etc.), así que el hosting debe redirigir todas las rutas a `index.html`:

- **Netlify**: archivo `public/_redirects` con `/* /index.html 200`.
- **Vercel**: un `vercel.json` con un *rewrite* de `/(.*)` a `/index.html`.

## Tecnologías

React 18, React Router 6, SWR, Tailwind CSS, react-icons y la tipografía Geist.
