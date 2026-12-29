# La Jugada

Manual de bolsillo para romper el hielo con humor y respeto. Trae 12 jugadas y un marcador; con Firebase conectado, además hay cuentas, jugadas de otros usuarios, calificaciones y tips.

## Documentación

En [`docs/`](docs/README.md) está todo lo demás: cómo funciona la app, Firebase, sistema visual, stack, revisión inicial y el prompt original.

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

Así funciona como demostración, sin cuentas. Para activarlas, copia `.env.example` como `.env.development`, llénalo y sigue [la guía de Firebase](docs/firebase.md).

## Otros comandos

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Genera la versión de producción |
| `npm run preview` | Falla con error 500; en [stack](docs/stack.md) está cómo probar la versión de producción |
| `npm test` | Corre las pruebas |
| `npm run lint` | Revisa el estilo del código |

## Estructura

- `src/data` — las jugadas, los capítulos del manual y los consejos
- `src/components/jugada` — pantallas y piezas visuales
- `src/hooks/use-scoreboard.tsx` — el marcador: en la cuenta o, sin sesión, en memoria
- `src/lib/firebase` — cuentas, base de datos e imágenes; `firestore.rules` y `storage.rules` deciden quién ve qué
- `src/routes` — las páginas de la app

## Tecnología

TanStack Start, React, TypeScript, Tailwind CSS y Firebase.
