# La Jugada

Manual de bolsillo para romper el hielo con humor y respeto. Funciona por completo en tu computadora: no usa servidor externo, cuentas ni base de datos, y las tipografías vienen incluidas.

## Documentación

En [`docs/`](docs/README.md) está todo lo demás: cómo funciona la app, sistema visual, stack, revisión inicial y el prompt original.

## Requisitos

- [Node.js](https://nodejs.org) 22 o superior (incluye npm)

## Cómo correrla en tu computadora

```sh
git clone <url-de-tu-repositorio>
cd <carpeta-del-proyecto>
npm install
npm run dev
```

Abre la dirección que aparece en la terminal (normalmente http://localhost:8080 o http://localhost:5173).

## Otros comandos

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la versión de producción |
| `npm run preview` | Sirve la versión de producción ya generada |
| `npm test` | Corre las pruebas del marcador |
| `npm run lint` | Revisa el estilo del código |

## Estructura

- `src/data` — las jugadas, los capítulos del manual y los consejos
- `src/components/jugada` — pantallas y piezas visuales
- `src/hooks/use-scoreboard.tsx` — el marcador de la sesión (se reinicia al recargar)
- `src/routes` — las páginas de la app

## Tecnología

TanStack Start, React, TypeScript y Tailwind CSS.
