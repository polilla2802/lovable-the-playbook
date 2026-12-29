# The Playbook (La Jugada)

Manual de bolsillo con piropos y situaciones para romper el hielo con una chica que te gustó en un bar, un restaurante, una fiesta, la calle o la playa. Cada jugada tiene un nivel de dificultad y un marcador que lleva cuántas veces funcionó y cuántas no.

La inspiración es _The Playbook_, el libro de Barney Stinson en _How I Met Your Mother_. El tono es seguro, teatral y burlón consigo mismo: el chiste siempre es él, nunca ella, y un "no" se acepta a la primera.

Lovable generó la primera versión a partir de un prompt (commit `11da9eb`, 28 de diciembre de 2026): solo la interfaz, con un marcador que se borraba al recargar. Después se agregaron cuentas, jugadas de usuarios, calificaciones y tips, con Firebase como backend. Mientras no se conecte a un proyecto de Firebase, la app funciona como aquella primera versión.

| Documento                                      | Qué responde                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Este archivo                                   | Qué hace la app, qué contenido trae y cómo está armado el código |
| [Sistema visual](sistema-visual.md)            | Paleta, fuentes, texturas, animaciones y componentes             |
| [Firebase](firebase.md)                        | Cómo conectar dev y prod, qué se guarda y quién puede verlo      |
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

Con Firebase conectado se suman estas (contenido de ejemplo):

![Tu cuenta, Comunidad, ficha de otro usuario, Nueva jugada y Tips](capturas/cuentas.webp)

| Pantalla            | Ruta                                    | Qué hace                                                                                                                                             |
| ------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio              | `/`                                     | Muestra una jugada al azar. "Dame otra jugada" la cambia sin repetir la anterior. Abajo van los totales.                                             |
| Jugadas             | `/jugadas`                              | Las jugadas del manual agrupadas por nivel. Con Firebase, también Comunidad, Mías y Guardadas (`?lista=`). Todas se filtran por lugar, nivel y tipo. |
| Detalle             | `/jugadas/:id`                          | Panel inferior sobre la lista: diagrama, lugar, piropo con botón de copiar, plan (solo en situaciones), cierre, retirada y marcador propio.          |
| Manual              | `/manual`                               | Índice de seis capítulos con consejos.                                                                                                               |
| Capítulo            | `/manual/:capitulo`                     | Lectura del capítulo en un panel igual al del detalle.                                                                                               |
| Escribir una jugada | `/jugadas/nueva`, `/jugadas/:id/editar` | Piropo o situación, con nivel, uno o varios lugares, imagen y si es solo para ti o para todos.                                                       |
| Tips                | `/tips`, `/tips/:id`                    | Consejos de los usuarios por categoría: seducción, citas, sexo y otros. Se escriben en `/tips/nuevo`.                                                |
| Tu cuenta           | `/cuenta`                               | Entrar o registrarse con correo o Google, recuperar la contraseña, cambiar el apodo y salir.                                                         |
| Marcador            | `/marcador`                             | Totales, efectividad, desglose por nivel, jugada estrella, la más bateada, pendientes e historial.                                                   |

El detalle y los capítulos son rutas, no ventanas emergentes: por eso se pueden compartir con un enlace y el botón "atrás" los cierra.

## Con cuenta y sin cuenta

|                                        | Sin cuenta                       | Con cuenta                                |
| -------------------------------------- | -------------------------------- | ----------------------------------------- |
| Las 48 jugadas y los 6 capítulos       | Sí                               | Sí                                        |
| Marcador                               | En memoria: se borra al recargar | Guardado, igual en todos sus dispositivos |
| Leer Comunidad y tips                  | No                               | Sí                                        |
| Escribir, guardar y calificar de 1 a 5 | No                               | Sí                                        |

- Lo que alguien registra antes de entrar pasa a su cuenta.
- Lo nuevo es privado hasta que su autor elige "Para todos". Se firma con un apodo, nunca con el correo.
- También se pueden calificar las jugadas del manual y las propias.

## Lugares

Bar, antro, fiesta, posada del trabajo, restaurante, café, calle, parque, playa, feria, gym, concierto, boda, súper y "donde sea". Una jugada puede tener varios.

- Las de "donde sea" salen en el filtro de cualquier lugar, porque también sirven ahí.
- El filtro se conserva al cambiar de lista y al abrir una ficha, y va en la dirección: `/jugadas?lugar=playa`.
- El manual tiene al menos dos jugadas propias para cada lugar, además de las de "donde sea".

## Cómo funciona el marcador

1. **"La usé"** suma un uso y lo deja pendiente. El celular vibra un instante, si puede.
2. La app pregunta **"¿Cómo te fue?"**. Conseguir su número o su Instagram cuenta como éxito, "Me batearon" como fallo y "Todavía no sé" lo deja pendiente.
3. Si cierras sin contestar, el uso queda pendiente y se resuelve después desde el Marcador.
4. Cada registro muestra un aviso con **"Deshacer"** durante 4 segundos. En el historial del Marcador se puede borrar cualquiera.

Las reglas:

- Usos = éxitos + fallos + pendientes, siempre.
- Efectividad = éxitos / (éxitos + fallos). Sin resultados se muestra "Sin estrenar".
- **Jugada estrella** es la de mayor efectividad y **la más bateada** la que tiene más fallos en total. Ambas piden al menos 3 usos.
- Sin Firebase, la app arranca con datos de ejemplo: 62 usos, 29 éxitos, 33 fallos y 47% de efectividad. Con Firebase, todos empiezan en cero.

## Contenido

### Niveles de dificultad

| Nivel | Nombre         | Descripción                                    | Efectividad de ejemplo |
| ----- | -------------- | ---------------------------------------------- | ---------------------- |
| I     | Calentamiento  | Riesgo bajo. Lo peor que pasa es un silencio.  | 57%                    |
| II    | Con Estilo     | Ya se requiere camisa planchada.               | 42%                    |
| III   | Sin Red        | Aquí se pierde la dignidad o se gana una cita. | 33%                    |
| IV    | Leyenda Urbana | Lo van a contar en tu boda o en tu funeral.    | 33%                    |

### Jugadas

Son 48, doce por nivel. Un **piropo** es una frase suelta; una **situación** agrega un plan de tres pasos. Los números son usos, éxitos y fallos de ejemplo; las que se agregaron después empiezan en cero.

Las tres primeras de cada nivel vienen del [prompt original](prompt-original-lovable.txt). Las demás se escribieron para la app: ninguna usa nombres, frases ni jugadas del libro o de la serie que la inspiraron.

| Nivel | Jugada              | Tipo      | Lugar                                    | U / É / F  |
| ----- | ------------------- | --------- | ---------------------------------------- | ---------- |
| I     | La Encuesta         | Piropo    | Donde sea                                | 12 / 7 / 5 |
| I     | El Honesto          | Piropo    | Donde sea                                | 9 / 6 / 3  |
| I     | La Segunda Opinión  | Situación | Bar o café                               | 7 / 3 / 4  |
| I     | El Vaso             | Piropo    | Café                                     | 0 / 0 / 0  |
| I     | La Fila             | Piropo    | Feria, concierto o súper                 | 0 / 0 / 0  |
| I     | El Visto Bueno      | Piropo    | Parque                                   | 0 / 0 / 0  |
| I     | El Turista Local    | Piropo    | Calle                                    | 0 / 0 / 0  |
| I     | El Perchero         | Piropo    | Gym                                      | 0 / 0 / 0  |
| I     | La Otra Letra       | Piropo    | Antro o concierto                        | 0 / 0 / 0  |
| I     | El Carrito          | Situación | Súper                                    | 0 / 0 / 0  |
| I     | La Sombrilla        | Situación | Playa                                    | 0 / 0 / 0  |
| I     | El Intercambio      | Situación | Posada del trabajo                       | 0 / 0 / 0  |
| II    | La Reseña           | Piropo    | Bar o restaurante                        | 8 / 3 / 5  |
| II    | La Jueza            | Situación | Bar o fiesta                             | 5 / 3 / 2  |
| II    | El Pronóstico       | Piropo    | Donde sea                                | 6 / 2 / 4  |
| II    | El Semáforo         | Piropo    | Calle                                    | 0 / 0 / 0  |
| II    | Las Libras          | Piropo    | Gym                                      | 0 / 0 / 0  |
| II    | El Suplente         | Piropo    | Bar, antro o fiesta                      | 0 / 0 / 0  |
| II    | El Tráiler          | Piropo    | Donde sea                                | 0 / 0 / 0  |
| II    | El Crucigrama       | Situación | Café o parque                            | 0 / 0 / 0  |
| II    | La Mesa Nueve       | Situación | Boda                                     | 0 / 0 / 0  |
| II    | La Única Vuelta     | Situación | Antro, fiesta, posada del trabajo o boda | 0 / 0 / 0  |
| II    | El Tiro al Blanco   | Situación | Feria                                    | 0 / 0 / 0  |
| II    | El Catador          | Situación | Bar o restaurante                        | 0 / 0 / 0  |
| III   | La Vacante          | Situación | Bar o restaurante                        | 3 / 1 / 2  |
| III   | El Enviado Especial | Situación | Bar o fiesta                             | 4 / 2 / 2  |
| III   | La Regadera         | Piropo    | Donde sea                                | 5 / 1 / 4  |
| III   | La Lista del Súper  | Piropo    | Súper                                    | 0 / 0 / 0  |
| III   | El Organillero      | Situación | Calle o parque                           | 0 / 0 / 0  |
| III   | El Castillo         | Situación | Playa                                    | 0 / 0 / 0  |
| III   | La Piñata           | Situación | Posada del trabajo                       | 0 / 0 / 0  |
| III   | La Visita Guiada    | Situación | Fiesta, posada del trabajo o boda        | 0 / 0 / 0  |
| III   | El Telonero         | Situación | Concierto                                | 0 / 0 / 0  |
| III   | El Ramo             | Situación | Boda                                     | 0 / 0 / 0  |
| III   | El Menú del Día     | Situación | Restaurante o café                       | 0 / 0 / 0  |
| III   | El Partido          | Situación | Parque o playa                           | 0 / 0 / 0  |
| IV    | La Rueda de Prensa  | Situación | Fiesta                                   | 1 / 0 / 1  |
| IV    | El Mapa del Tesoro  | Situación | Bar                                      | 2 / 1 / 1  |
| IV    | El Contrato         | Situación | Antro, fiesta, concierto o boda          | 0 / 0 / 0  |
| IV    | El Documental       | Situación | Parque, playa o feria                    | 0 / 0 / 0  |
| IV    | El Traductor        | Situación | Bar, antro o fiesta                      | 0 / 0 / 0  |
| IV    | La Subasta          | Situación | Bar o fiesta                             | 0 / 0 / 0  |
| IV    | La Rifa             | Situación | Fiesta, posada del trabajo o feria       | 0 / 0 / 0  |
| IV    | El Trámite          | Situación | Bar, fiesta o posada del trabajo         | 0 / 0 / 0  |
| IV    | El Infomercial      | Situación | Bar, antro o fiesta                      | 0 / 0 / 0  |
| IV    | La Botella al Mar   | Situación | Playa                                    | 0 / 0 / 0  |
| IV    | La Dedicatoria      | Situación | Bar o antro                              | 0 / 0 / 0  |
| IV    | El Premio           | Piropo    | Donde sea                                | 0 / 0 / 0  |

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
    screens.tsx              Inicio, Jugadas, Manual y Marcador
    play-sheet.tsx           Detalle de jugada y "¿Cómo te fue?"
    play-lists.tsx           Comunidad, Mías y Guardadas
    play-form.tsx, tip-form.tsx   Formularios; sus campos están en form-controls.tsx
    play-rating.tsx          Las estrellas
    tips-screen.tsx          Lista y lectura de tips
    account-screen.tsx       Tu cuenta
    user-content.tsx         Firma, foto, editar y borrar
    states.tsx               Cargando, error y "entra para…"
    chapter-reader.tsx       Lectura de un capítulo
    visuals.tsx              Ficha, pizarrón táctico, títulos y contadores
    app-shell.tsx            Fondo de piel, encabezado y barra inferior
  components/ui/             46 componentes de shadcn/ui; la app usa 5
  hooks/                     Sesión, marcador, jugadas de usuarios y tips
  lib/firebase/              Lo único que habla con Firebase
  lib/                       Cuenta, imágenes, calificaciones y formularios
  data/                      Contenido: plays.ts, tips.ts, places.ts, límites, filtros y metadata.ts (SEO)
  types.ts                   Todos los tipos
  styles.css                 Tokens de diseño y estilos de toda la app
  test/                      Pruebas
  server.ts, start.ts        Plantilla de Lovable: render en servidor y manejo de errores
firestore.rules, storage.rules   Quién puede leer y escribir qué
```

### El estado

[`use-scoreboard.tsx`](../src/hooks/use-scoreboard.tsx) mantiene la lista de usos: con sesión está en Firestore y sin ella, en memoria. Los contadores no se guardan, se calculan de esa lista cada vez. Todas las pantallas leen del mismo hook y por eso cambian al mismo tiempo. Las jugadas de usuarios y los tips se piden con React Query.

| `useScoreboard()`             | Qué hace                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- |
| `registerUse(play)`           | Agrega un uso pendiente y devuelve su `id`                                |
| `resolve(id, outcome)`        | Le pone resultado: `number`, `instagram`, `failure` o `pending`           |
| `undo(id, previous?)`         | Borra el uso o, si recibe el resultado previo, lo regresa a ese resultado |
| `getStats(playId)` y `totals` | Contadores de una jugada y de toda la app                                 |
| `scores`                      | Contadores de cada jugada que tenga alguno, también las de usuarios       |
| `entries`                     | Los usos, para pendientes e historial                                     |
| `restore(entry)`              | Regresa un uso recién borrado                                             |
| `status`, `error` y `retry`   | Si el marcador de la cuenta ya cargó, falló o vive solo en memoria        |
| `current` y `setCurrent`      | Posición de la jugada que se ve en Inicio                                 |

### Agregar una jugada

1. Agrega un objeto a `plays` en [`plays.ts`](../src/data/plays.ts). Su `id` se vuelve la URL, y la lista, el detalle y los totales la toman solos.
2. Elige sus `places` de [`places.ts`](../src/data/places.ts) y deja `stats` en ceros si no es un dato de ejemplo.
3. Define `board`, el diagrama: posiciones (`you`, `her`, `friend`, `furniture`) y la ruta, en un lienzo de 100×60.
4. Suma el `id` a `isOfficial()` en [`firestore.rules`](../firestore.rules) y publica las reglas; si no, nadie podrá calificarla.
5. Súmala a la tabla de arriba. Los conteos de la app salen solos de la lista, y [`plays.test.ts`](../src/test/plays.test.ts) avisa si le faltan pasos, si un lugar se queda sin jugadas o si se repite un `id`.
