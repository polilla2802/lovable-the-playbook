# Sistema visual

![Paleta y tipografías de la app](capturas/sistema-visual.webp)

La app es un cuaderno de estrategia viejo: piel café gastada con lámina dorada art déco por fuera; por dentro, fichas de papel pegadas con cinta y jugadas dibujadas como en el pizarrón de un entrenador. Todo está definido en [`src/styles.css`](../src/styles.css).

## De la portada del libro a la app

| En la portada                          | En la app                                                            |
| -------------------------------------- | -------------------------------------------------------------------- |
| Piel café gastada                      | Fondo `.leather-surface`: ruido SVG en mosaico y una viñeta suave    |
| Letras en lámina dorada                | `FoilTitle`: degradado dorado recortado al texto, con relieve        |
| Marco dorado con esquinas ornamentadas | `.deco-frame`, solo en Inicio                                        |
| Foto instantánea pegada con cinta      | `PlayCard`: ficha de papel ligeramente girada, con cinta translúcida |
| Rombo                                  | Ícono de la app, esquinas del marco y separador `Ornament`           |
| Firma manuscrita                       | Notas en Kaushan Script                                              |

La app no usa logos, fotos, personajes ni frases de la serie; así lo pedía el prompt.

## Paleta

El contraste se midió contra el fondo indicado. El mínimo recomendado (WCAG AA) es 4.5 para texto normal y 3 para texto grande.

| Token            | Hex       | Uso                                        | Contraste            |
| ---------------- | --------- | ------------------------------------------ | -------------------- |
| `--cuero-900`    | `#231E1D` | Fondo principal y texto sobre papel        | 14.7 sobre papel     |
| `--cuero-800`    | `#302B29` | Superficies y barra inferior               | —                    |
| `--cuero-700`    | `#443D38` | Superficie elevada y trazos del pizarrón   | 9.5 sobre papel      |
| `--cuero-500`    | `#655B52` | Bordes                                     | —                    |
| `--oro-luz`      | `#E5E06A` | Brillo de la lámina y foco del teclado     | 10.1 sobre cuero-800 |
| `--oro`          | `#D7D05F` | Títulos, botón primario e íconos activos   | 8.7 sobre cuero-800  |
| `--oro-medio`    | `#BBB457` | Texto secundario sobre piel                | 6.5 sobre cuero-800  |
| `--oro-sombra`   | `#988D54` | Líneas, ornamentos y números grandes       | 4.2 sobre cuero-800  |
| `--papel`        | `#F3F2F2` | Fichas y texto principal sobre piel        | 12.5 sobre cuero-800 |
| `--papel-sombra` | `#DBDADB` | Bordes del papel, cinta y texto secundario | 10.0 sobre cuero-800 |
| `--gris-foto`    | `#5D5352` | Texto secundario sobre papel               | 6.7 sobre papel      |
| `--exito`        | `#8FBF7F` | Éxitos sobre piel                          | 6.6 sobre cuero-800  |
| `--exito-papel`  | `#2F6B3C` | Éxitos sobre papel                         | 5.7 sobre papel      |
| `--fallo`        | `#E07A5F` | Fallos sobre piel                          | 4.7 sobre cuero-800  |
| `--fallo-papel`  | `#9B2D20` | Fallos sobre papel                         | 6.7 sobre papel      |

Reglas de uso:

- Nunca pongas texto dorado sobre papel: su contraste va de 1.4 a 3.0.
- Usa `--oro-sombra` en líneas, íconos y números grandes, no en texto chico.
- Éxito y fallo siempre llevan número o ícono, además del color.
- Un solo botón primario por pantalla: fondo oro con texto `--cuero-900`.
- Usa siempre los tokens, nunca un hex suelto en un componente.

### Equivalencias con shadcn/ui

Los componentes de shadcn toman estos mismos colores con sus nombres habituales:

| Variable de shadcn             | Token                 |
| ------------------------------ | --------------------- |
| `background` / `foreground`    | `cuero-900` / `papel` |
| `primary` / su texto           | `oro` / `cuero-900`   |
| `secondary`, `card`, `popover` | `cuero-800`           |
| `muted`, `accent`              | `cuero-700`           |
| `muted-foreground`             | `oro-medio`           |
| `border`, `input` / `ring`     | `cuero-500` / `oro`   |
| `success` / `failure`          | `exito` / `fallo`     |
| `destructive`                  | `fallo`               |

Los tokens propios no existen como clases de Tailwind: `bg-primary` funciona, `bg-oro` no. Para usarlos así hay que agregarlos al bloque `@theme` de `styles.css`.

## Tipografía

Las cinco fuentes son de Google Fonts, pero se instalan con Fontsource y viajan dentro de la app: no se descargan de Google y su licencia (OFL 1.1) permite uso comercial. Solo se carga el juego de caracteres latino, que cubre el español.

| Fuente         | Pesos cargados             | Para qué                                      | Tamaños en la app                                                        |
| -------------- | -------------------------- | --------------------------------------------- | ------------------------------------------------------------------------ |
| Amarante       | 400                        | Logo, títulos y nombres de jugadas            | Logo 48–57 px, títulos 38–41 px, detalle 34 px, listas 24 px             |
| Bebas Neue     | 400                        | Botones, etiquetas, pestañas y números        | Marcador 56 px, botón primario 21–24 px, barra 16 px, etiquetas 14–18 px |
| Cinzel         | 600                        | Números romanos de nivel y folios de capítulo | 27 px y 16 px; 13 px en los márgenes de escritorio                       |
| Kaushan Script | 400                        | Notas manuscritas sobre papel                 | 18 px en la ficha, 23 px en los capítulos                                |
| Crimson Pro    | 400, 400 itálica, 500, 600 | Texto corrido y piropos                       | Base 19 px, piropos 26 px, capítulos 23 px, notas 17–18 px               |

**Tamaño mínimo.** La app se usa sobre todo en el celular, así que en pantalla ningún texto mide menos de 14 px y el texto corrido empieza en 17. La excepción es el pizarrón en pantallas de 370 px o menos: su leyenda y sus rótulos bajan a 13.

Los rótulos del pizarrón van dentro del dibujo y crecen con él: miden 5.8 unidades del SVG, unos 15 px en la ficha de Inicio y 18 en el detalle. Con más de 6 unidades empiezan a encimarse en algunas jugadas.

Los títulos `FoilTitle` van en mayúsculas, con interlineado de 0.95 y un degradado vertical de `oro-luz` a `oro` a `oro-sombra`.

## Texturas y piezas

- **Piel:** mosaico de 180×180 px con ruido (`feTurbulence`) guardado en `--leather-texture`. Es una imagen fija, así que no traba el scroll.
- **Papel:** el mismo truco, más tenue, en `--paper-texture`.
- **Ficha:** giro fijo por jugada (−0.7°, 0° o 0.7°), cinta arriba y sombra corta.
- **Pizarrón táctico:** SVG de 100×60 visto desde arriba. El círculo eres tú, la X es ella, los triángulos son tus amigos, los rectángulos son barra o mesa y la flecha punteada es tu ruta.
- **Sello:** "ANOTADA" en verde o "BATEADO" en rojo, girado 9°.
- **Tablero:** números grandes con una línea al centro, como marcador deportivo antiguo.

## Animaciones

| Qué se mueve         | Duración | Cómo                                                  |
| -------------------- | -------- | ----------------------------------------------------- |
| Ruta del pizarrón    | 900 ms   | Se dibuja sola al abrir el detalle y termina punteada |
| Ficha nueva          | 350 ms   | Cae con un rebote leve                                |
| Dígitos del marcador | 300 ms   | Giran al cambiar de número                            |
| Sello                | 250 ms   | Aparece grande y se asienta                           |
| Ficha que se va      | 180 ms   | Sale volando hacia arriba a la derecha                |
| Botón primario       | 150 ms   | Se aclara al pasar el cursor y se hunde al tocarlo    |

Con `prefers-reduced-motion` solo quedan cambios de opacidad.

## Medidas

- La app se diseñó a 390 px. En escritorio es una columna centrada de 480 px con la piel llenando el resto.
- Hay ajustes a 430 y 370 px de ancho. Los textos laterales de escritorio aparecen desde 1101 px.
- Las esquinas son de 2 px, con máximo de 4 px. Los avisos son la excepción: usan 8 px y la fuente del sistema.

## Componentes

| Archivo                                                             | Componentes                                                                                    |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`visuals.tsx`](../src/components/jugada/visuals.tsx)               | `LeatherSurface`, `FoilTitle`, `Ornament`, `TacticBoard`, `StatStrip`, `PlayCard`, `ScoreTile` |
| [`app-shell.tsx`](../src/components/jugada/app-shell.tsx)           | `AppShell`, `BottomNav`                                                                        |
| [`screens.tsx`](../src/components/jugada/screens.tsx)               | `HomeScreen`, `PlaysScreen`, `ManualScreen`, `ScoreboardScreen`, `PageHeading`, `LevelTabs`    |
| [`play-lists.tsx`](../src/components/jugada/play-lists.tsx)         | `PlayRow`, `CommunityPlays`, `OwnPlays`, `SavedPlays`, `NoMatches`                             |
| [`play-rating.tsx`](../src/components/jugada/play-rating.tsx)       | `PlayRating`                                                                                   |
| [`tips-screen.tsx`](../src/components/jugada/tips-screen.tsx)       | `TipsScreen`, `TipReader`                                                                      |
| [`account-screen.tsx`](../src/components/jugada/account-screen.tsx) | `AccountScreen`                                                                                |
| [`form-controls.tsx`](../src/components/jugada/form-controls.tsx)   | `Field`, `ChoiceGroup`, `ImageField`                                                           |
| [`user-content.tsx`](../src/components/jugada/user-content.tsx)     | `Byline`, `RatingLabel`, `InstantPhoto`, `OwnerTools`                                          |
| [`states.tsx`](../src/components/jugada/states.tsx)                 | `Waiting`, `LoadError`, `SignInGate`, `SignInLink`                                             |
| [`play-sheet.tsx`](../src/components/jugada/play-sheet.tsx)         | `PlaySheet`, `ResultPicker`                                                                    |
| [`chapter-reader.tsx`](../src/components/jugada/chapter-reader.tsx) | `ChapterReader`                                                                                |

Los íconos son de Lucide. La excepción es la G del botón de Google, que lleva sus colores oficiales y por eso está aparte, en `public/google-g.svg`. Los componentes usan clases propias de `styles.css`, no utilidades de Tailwind; las pantallas de error y los componentes de shadcn sí las usan.
