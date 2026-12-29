# The Playbook (La Jugada)

Manual de bolsillo con piropos y situaciones para romper el hielo con una chica que te gustó en un bar, un restaurante, una fiesta, la calle o la playa. Cada jugada tiene un nivel de dificultad y un marcador que lleva cuántas veces funcionó y cuántas no.

La inspiración es _The Playbook_, el libro de Barney Stinson en _How I Met Your Mother_. El tono es seguro, teatral y burlón consigo mismo: el chiste siempre es él, nunca ella, y un "no" se acepta a la primera.

Lovable generó la primera versión a partir de un prompt. Esta documentación describe lo que entregó (commit `11da9eb`, 28 de diciembre de 2026). Es solo la interfaz: no hay cuentas, base de datos ni IA, y el marcador se borra al recargar.

| Documento                                      | Qué responde                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Este archivo                                   | Qué hace la app, qué contenido trae y cómo está armado el código |
| [Sistema visual](sistema-visual.md)            | Paleta, fuentes, texturas, animaciones y componentes             |
| [Stack y librerías](stack.md)                  | Tecnología, dependencias, comandos, build y despliegue           |
| [Revisión inicial](revision-inicial.md)        | Qué cumplió Lovable, qué falla y qué falta decidir               |
| [Prompt original](prompt-original-lovable.txt) | Lo que se le pidió a Lovable, tal cual                           |

## Pantallas

| Inicio                          | Jugadas                           | Detalle                                     |
| ------------------------------- | --------------------------------- | ------------------------------------------- |
| ![Inicio](capturas/inicio.webp) | ![Jugadas](capturas/jugadas.webp) | ![Detalle de jugada](capturas/detalle.webp) |

| ¿Cómo te fue?                                   | Manual                          | Marcador                            |
| ----------------------------------------------- | ------------------------------- | ----------------------------------- |
| ![Registrar resultado](capturas/resultado.webp) | ![Manual](capturas/manual.webp) | ![Marcador](capturas/marcador.webp) |

| Pantalla | Ruta                | Qué hace                                                                                                                                    |
| -------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio   | `/`                 | Muestra una jugada al azar. "Dame otra jugada" la cambia sin repetir la anterior. Abajo van los totales.                                    |
| Jugadas  | `/jugadas`          | Las 12 jugadas agrupadas por nivel, con filtros por nivel y por tipo.                                                                       |
| Detalle  | `/jugadas/:id`      | Panel inferior sobre la lista: diagrama, lugar, piropo con botón de copiar, plan (solo en situaciones), cierre, retirada y marcador propio. |
| Manual   | `/manual`           | Índice de seis capítulos con consejos.                                                                                                      |
| Capítulo | `/manual/:capitulo` | Lectura del capítulo en un panel igual al del detalle.                                                                                      |
| Marcador | `/marcador`         | Totales, efectividad, desglose por nivel, jugada estrella, la más bateada, pendientes e historial de la sesión.                             |

El detalle y los capítulos son rutas, no ventanas emergentes: por eso se pueden compartir con un enlace y el botón "atrás" los cierra.

## Cómo funciona el marcador

1. **"La usé"** suma un uso y lo deja pendiente. El celular vibra un instante, si puede.
2. La app pregunta **"¿Cómo te fue?"**. Conseguir su número o su Instagram cuenta como éxito, "Me batearon" como fallo y "Todavía no sé" lo deja pendiente.
3. Si cierras sin contestar, el uso queda pendiente y se resuelve después desde el Marcador.
4. Cada registro muestra un aviso con **"Deshacer"** durante 4 segundos. El historial del Marcador también permite deshacer.

Las reglas:

- Usos = éxitos + fallos + pendientes, siempre.
- Efectividad = éxitos / (éxitos + fallos). Sin resultados se muestra "Sin estrenar".
- **Jugada estrella** es la de mayor efectividad y **la más bateada** la que tiene más fallos en total. Ambas piden al menos 3 usos.
- La app arranca con datos de ejemplo: 62 usos, 29 éxitos, 33 fallos y 47% de efectividad. Lo que registras se suma a esos números y se pierde al recargar.

## Contenido

### Niveles de dificultad

| Nivel | Nombre         | Descripción                                    | Efectividad de ejemplo |
| ----- | -------------- | ---------------------------------------------- | ---------------------- |
| I     | Calentamiento  | Riesgo bajo. Lo peor que pasa es un silencio.  | 57%                    |
| II    | Con Estilo     | Ya se requiere camisa planchada.               | 42%                    |
| III   | Sin Red        | Aquí se pierde la dignidad o se gana una cita. | 33%                    |
| IV    | Leyenda Urbana | Lo van a contar en tu boda o en tu funeral.    | 33%                    |

### Jugadas

Un **piropo** es una frase suelta; una **situación** agrega un plan de tres pasos. Los números son usos, éxitos y fallos de ejemplo.

| Nivel | Jugada              | Tipo      | Lugar             | U / É / F  |
| ----- | ------------------- | --------- | ----------------- | ---------- |
| I     | La Encuesta         | Piropo    | Donde sea         | 12 / 7 / 5 |
| I     | El Honesto          | Piropo    | Donde sea         | 9 / 6 / 3  |
| I     | La Segunda Opinión  | Situación | Bar o café        | 7 / 3 / 4  |
| II    | La Reseña           | Piropo    | Bar o restaurante | 8 / 3 / 5  |
| II    | La Jueza            | Situación | Fiesta o bar      | 5 / 3 / 2  |
| II    | El Pronóstico       | Piropo    | Donde sea         | 6 / 2 / 4  |
| III   | La Vacante          | Situación | Bar o terraza     | 3 / 1 / 2  |
| III   | El Enviado Especial | Situación | Fiesta o bar      | 4 / 2 / 2  |
| III   | La Regadera         | Piropo    | Donde sea         | 5 / 1 / 4  |
| IV    | La Rueda de Prensa  | Situación | Fiesta            | 1 / 0 / 1  |
| IV    | El Mapa del Tesoro  | Situación | Bar               | 2 / 1 / 1  |
| IV    | El Contrato         | Situación | Lugar con música  | 0 / 0 / 0  |

### Capítulos del manual

1. Antes de acercarte
2. Los primeros diez segundos
3. Que no se muera la plática
4. Cómo leer las señales
5. Pedir el número
6. La retirada elegante

## Cómo está armado el código

```text
src/
  routes/                    Una ruta por archivo (TanStack Router)
  components/jugada/         Todo lo propio de la app
    screens.tsx              Las cuatro pantallas y los filtros
    play-sheet.tsx           Detalle de jugada y "¿Cómo te fue?"
    chapter-reader.tsx       Lectura de un capítulo
    visuals.tsx              Ficha, pizarrón táctico, títulos y contadores
    app-shell.tsx            Fondo de piel, encabezado y barra inferior
  components/ui/             46 componentes de shadcn/ui; la app solo usa drawer y sonner
  hooks/use-scoreboard.tsx   El marcador: único lugar que lee y modifica contadores
  data/                      Contenido: plays.ts, tips.ts y metadata.ts (SEO)
  types.ts                   Play, Entry, Stats, Board y Chapter
  styles.css                 Tokens de diseño y estilos de toda la app
  test/                      Pruebas del marcador y de las rutas
  server.ts, start.ts, lib/  Plantilla de Lovable: render en servidor y manejo de errores
```

### El estado

[`use-scoreboard.tsx`](../src/hooks/use-scoreboard.tsx) guarda en memoria una lista de usos de la sesión. Los contadores no se guardan: se calculan cada vez, sumando esa lista a los datos de ejemplo de `plays.ts`. Todas las pantallas leen del mismo hook y por eso cambian al mismo tiempo.

| `useScoreboard()`             | Qué hace                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- |
| `registerUse(playId)`         | Agrega un uso pendiente y devuelve su `id`                                |
| `resolve(id, outcome)`        | Le pone resultado: `number`, `instagram`, `failure` o `pending`           |
| `undo(id, previous?)`         | Borra el uso o, si recibe el resultado previo, lo regresa a ese resultado |
| `getStats(playId)` y `totals` | Contadores de una jugada y de toda la app                                 |
| `entries`                     | Usos de la sesión, para pendientes e historial                            |
| `current` y `setCurrent`      | Posición de la jugada que se ve en Inicio                                 |

### Agregar una jugada

1. Agrega un objeto a `plays` en [`plays.ts`](../src/data/plays.ts). Su `id` se vuelve la URL, y la lista, el detalle y los totales la toman solos.
2. Deja `stats` en ceros si no es un dato de ejemplo.
3. Define `board`, el diagrama: posiciones (`you`, `her`, `friend`, `furniture`) y la ruta, en un lienzo de 100×60.
4. Actualiza lo que está escrito a mano: "Doce formas…" en [`screens.tsx`](../src/components/jugada/screens.tsx#L128), "12 JUGADAS" en [`app-shell.tsx`](../src/components/jugada/app-shell.tsx#L69) y el conteo en [`scoreboard.test.ts`](../src/test/scoreboard.test.ts#L64).
