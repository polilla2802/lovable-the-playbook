# Stack y librerías

Las versiones son las instaladas con `npm install` el 28 de diciembre de 2026.

## En una mirada

| Capa             | Tecnología                                           |
| ---------------- | ---------------------------------------------------- |
| Interfaz         | React 19.3.1 y TypeScript 5.9.3 en modo estricto     |
| Framework        | TanStack Start 1.168.61, con render en servidor      |
| Rutas            | TanStack Router 1.170.42, una ruta por archivo       |
| Estilos          | Tailwind CSS 4.3.5 y unas 2,000 líneas de CSS propio |
| Componentes base | shadcn/ui, estilo `new-york`                         |
| Build            | Vite 8.1.7, con la configuración de Lovable          |
| Servidor         | Nitro 3.0 beta, preparado para Cloudflare Workers    |
| Pruebas          | Vitest 4.1.12, Testing Library y jsdom               |
| Calidad          | ESLint 9.39.5 y Prettier 3.10.3                      |
| Backend          | Firebase 13.5.1: Authentication, Firestore y Storage |

## Librerías que la app usa

| Librería                     | Versión       | Para qué                                                                  |
| ---------------------------- | ------------- | ------------------------------------------------------------------------- |
| `@tanstack/react-router`     | 1.170.42      | Rutas, enlaces, filtros en la URL y títulos de cada página                |
| `@tanstack/react-start`      | 1.168.61      | Render en servidor                                                        |
| `vaul`                       | 1.1.2         | Panel inferior que se cierra al deslizar                                  |
| `sonner`                     | 2.0.8         | Avisos con "Deshacer"                                                     |
| `lucide-react`               | 0.575.0       | Íconos                                                                    |
| `@fontsource/*` (5 paquetes) | 6.0.x         | Amarante, Bebas Neue, Cinzel, Crimson Pro y Kaushan Script                |
| `clsx` y `tailwind-merge`    | 2.1.1 y 3.7.3 | Función `cn()` para combinar clases                                       |
| `firebase`                   | 13.5.1        | Cuentas, base de datos e imágenes ([guía](firebase.md))                   |
| `@tanstack/react-query`      | 5.109.0       | Pide y recuerda las jugadas de usuarios, calificaciones y tips            |
| `react-hook-form`            | 7.94.0        | Formularios de cuenta, jugadas y tips                                     |
| `tw-animate-css`             | 1.5.0         | Se importa en `styles.css`; solo la aprovechan componentes que no se usan |

## Instaladas y sin uso

De los 46 componentes de shadcn/ui, la app usa 5: `drawer`, `input`, `label`, `sonner` y `textarea`. Estas librerías solo existen por los otros 41 o no las importa nadie. No llegan al JavaScript que descarga el usuario; solo pesan en la instalación.

- **Solo las importan componentes de shadcn sin uso:** 25 de los 26 paquetes `@radix-ui/*` (`label` sí se usa), `cmdk`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels` y `recharts`.
- **No las importa ningún archivo:** `zod`, `date-fns` y `@hookform/resolvers`.

## Comandos

| Comando            | Qué hace                                      | Estado al revisarlo                                                          |
| ------------------ | --------------------------------------------- | ---------------------------------------------------------------------------- |
| `npm install`      | Instala dependencias (Node 22 o superior)     | Ya estaban instaladas; todo se probó con Node 26                             |
| `npm run dev`      | Abre la app en `http://localhost:8080`        | Funciona. También muestra una dirección de red para abrirla desde un celular |
| `npm test`         | Corre las pruebas                             | 47 de 47 pasan, con [una precaución en Windows](#precaución-en-windows)      |
| `npx tsc --noEmit` | Revisa los tipos                              | Sin errores                                                                  |
| `npm run lint`     | Revisa el código                              | Falla: 4 errores de formato y 15 advertencias                                |
| `npm run format`   | Da formato a todo el proyecto con Prettier    | No se ejecutó                                                                |
| `npm run build`    | Genera la versión de producción en `.output/` | Funciona, con la misma precaución                                            |
| `npm run preview`  | Debería servir la versión de producción       | Falla con error 500; usa la alternativa de abajo                             |

### Probar la versión de producción en tu computadora

`npm run preview` busca `dist/server/server.js`, pero el build escribe en `.output/`. Esto sí funciona, en PowerShell:

```powershell
$env:NITRO_PRESET = "node-server"
npm run build
node .output/server/index.mjs
```

Al terminar, borra la variable con `Remove-Item Env:NITRO_PRESET` para que el siguiente build vuelva a ser para Cloudflare.

### Precaución en Windows

Si la terminal está en `c:\...` con minúscula, dos comandos fallan aunque el código esté bien:

- `npm run build` termina sin avisos pero sale mal: las cinco fuentes apuntan a una ruta que no existe y todo el JavaScript queda en un solo archivo.
- `npm test` no corre ninguna prueba y muestra `Cannot read properties of undefined (reading 'config')`.

Las herramientas distinguen mayúsculas al comparar rutas y, para ellas, `c:` no es igual a `C:`. Cómo evitarlo:

- En PowerShell no pasa.
- En Git Bash puede pasar cuando VS Code abre la terminal, y volver a entrar con `cd /c/Users/...` no siempre lo arregla. Usa PowerShell para esos comandos.
- Para comprobarlo, `node -p "process.cwd()"` debe empezar con `C:`, y después del build debe haber 8 archivos `.woff2` en `.output/public/assets`.

## Build y despliegue

- Lovable publica la app desde su propia plataforma. Fuera de ella, el build queda listo para Cloudflare Workers y otra plataforma se elige con la variable `NITRO_PRESET`.
- Al abrir Inicio se descargan unos 214 kB comprimidos entre JavaScript y CSS, más las fuentes: 8 archivos de 13 a 34 kB. Con Firebase conectado se suman 37 kB para saber si hay sesión y, solo si la hay, 167 kB de Firestore.
- [`vite.config.ts`](../vite.config.ts) casi no tiene código porque `@lovable.dev/vite-tanstack-config` ya incluye los plugins de React, Tailwind, TanStack Start y Nitro. Agregarlos a mano rompe la app.

## Lo que hay que respetar de Lovable

Las reglas completas están en [`AGENTS.md`](../AGENTS.md). Las que más importan:

- La rama conectada a Lovable se sincroniza con cada push: no uses `push --force` ni reescribas commits que ya subiste.
- La base de datos, los secretos y los conectores se cambian desde Lovable, no a mano.
- `src/routeTree.gen.ts` se genera solo; no se edita.

El repositorio tiene dos ramas, `mint` (principal) y `dev`, hoy en el mismo commit. El código no indica cuál está conectada a Lovable.

## Dos archivos de versiones

Conviven `package-lock.json` (npm) y `bun.lock` (Bun), y ya no coinciden: 44 de las 78 dependencias que dejó Lovable tienen versiones distintas (React, por ejemplo, es 19.3.1 en uno y 19.2.8 en el otro) y `bun.lock` todavía no incluye `firebase`. Se actualiza con `bun install`. Conviene quedarse con uno solo; está en la lista de [decisiones pendientes](revision-inicial.md#por-decidir).
