# Firebase

Las cuentas, las jugadas de usuarios, las calificaciones, el marcador guardado y los tips viven en Firebase. Hay dos proyectos separados: dev, para probar, y prod, para la gente.

Mientras el archivo `.env` de un entorno esté incompleto, la app funciona ahí como demostración: sin cuentas y con los números de ejemplo.

## Puesta en marcha

Son los mismos pasos en dev y en prod. Empieza por dev.

### 1. Conectar la app

1. En la [consola de Firebase](https://console.firebase.google.com), entra a Configuración del proyecto > General > Tus apps y registra una app web (`</>`). No hace falta Firebase Hosting.
2. Copia los valores de `firebaseConfig` al archivo del entorno: `.env.development` para dev, `.env.production` para prod. Si no existe, créalo copiando `.env.example`.

   | En `firebaseConfig` | En el archivo                       |
   | ------------------- | ----------------------------------- |
   | `apiKey`            | `VITE_FIREBASE_API_KEY`             |
   | `authDomain`        | `VITE_FIREBASE_AUTH_DOMAIN`         |
   | `projectId`         | `VITE_FIREBASE_PROJECT_ID`          |
   | `storageBucket`     | `VITE_FIREBASE_STORAGE_BUCKET`      |
   | `messagingSenderId` | `VITE_FIREBASE_MESSAGING_SENDER_ID` |
   | `appId`             | `VITE_FIREBASE_APP_ID`              |

3. Reinicia `npm run dev`.

Estos valores [son públicos por diseño](https://firebase.google.com/docs/projects/api-keys): viajan en el navegador de cada visitante. Lo que protege los datos son las reglas del paso 5. Aun así, los `.env` están en `.gitignore`: cada computadora tiene los suyos. **Lo que nunca se sube es la llave de una cuenta de servicio** (el JSON de la pestaña "Cuentas de servicio"): da acceso total y se salta las reglas. La app no la necesita.

### 2. Autorizar los dominios

El correo con contraseña y Google ya están activados. Falta decir desde dónde se puede entrar, en Authentication > Configuración > Dominios autorizados:

- **dev:** `localhost`, que [ya no viene incluido](https://firebase.google.com/docs/auth/faq-and-troubleshooting) en proyectos nuevos, y el dominio de la vista previa de Lovable.
- **prod:** solo el dominio donde se publica la app.

Escribe el dominio completo, como `mi-app.lovable.app`. Firebase también acepta todos los subdominios de lo que pongas: `lovable.app` a secas autorizaría las apps de cualquiera en Lovable.

### 3. Crear la base de datos

En Firestore Database, crea la base en **modo de producción**, que empieza con todo cerrado. La ubicación no se puede cambiar después; `us-central1` sirve también para el paso siguiente.

### 4. Activar Storage

[Requiere el plan Blaze](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024) (pago por uso, con tarjeta), también en dev. La cuota gratis solo aplica en `us-central1`, `us-east1` y `us-west1`. Conviene poner una alerta de presupuesto, que avisa pero no detiene el gasto.

Sin Storage, lo único que falla es subir imágenes.

### 5. Publicar reglas e índices

Desde la carpeta del proyecto:

```powershell
npx firebase-tools login
npx firebase-tools use --add    # una vez por proyecto; ponles de alias dev y prod
npx firebase-tools deploy --only firestore,storage --project dev
npx firebase-tools deploy --only firestore,storage --project prod
```

Si todavía no activas Storage, usa `--only firestore`. Los índices tardan unos minutos en quedar listos. Hay que repetir el `deploy` cada vez que cambien `firestore.rules`, `storage.rules` o `firestore.indexes.json`; subir a git no los publica.

### 6. Comprobar

1. Crea una cuenta, toca "La usé" en una jugada y recarga: el uso sigue en el Marcador.
2. Escribe una jugada para todos, con imagen. Desde otra cuenta, búscala en Comunidad, guárdala y califícala.
3. Hazla privada: en la otra cuenta aparece como "Ya no está disponible".

### Probar con Postman

[`docs/postman/la-jugada.postman_collection.json`](postman/la-jugada.postman_collection.json) trae las peticiones a Firebase que hace la app: cuentas, perfil, imágenes, jugadas, calificaciones, guardadas, marcador y tips. Sirve para probar los datos, las reglas y los índices sin abrirla.

1. En Postman, importa la colección y el entorno `docs/postman/la-jugada-dev.postman_environment.json`. El entorno no se sube a git: si no lo tienes, crea uno con `apiKey`, `projectId` y `storageBucket`, con los valores de `.env.development`.
2. Elige el entorno arriba a la derecha y escribe ahí `email` y `password` de una cuenta de prueba, no la tuya.
3. Corre "Crear cuenta" y luego la petición que quieras. Para probarlas todas en orden, selecciona la colección y toca **Run** y **Start run**; al final borra lo que creó, menos la cuenta y los votos.

Córrela completa solo en dev: mientras corre, publica jugadas y tips que los demás pueden ver. Para consultar prod hay otro entorno, `la-jugada-prod.postman_environment.json`, con los valores de `.env.production`. Al cambiar de uno a otro, vuelve a correr "Entrar".

### Lovable

Lovable arma la app con lo que hay en git. Como los `.env` no se suben, su vista previa y lo que publique salen como demostración, sin cuentas. Tampoco sirve ponerlos en Secrets: pide que los valores `VITE_` estén [en archivos `.env` dentro de git](https://docs.lovable.dev/features/secrets).

Si vas a publicar con Lovable, agrega `!.env.production` debajo de `!.env.example` en `.gitignore` y súbelo con los valores de prod. Su documentación solo habla de `.env`; si las cuentas no aparecen, usa ese nombre.

## Cómo se guardan los datos

| Ruta en Firestore                                              | Qué guarda                                                                                    |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `users/{uid}`                                                  | Apodo                                                                                         |
| `users/{uid}/uses/{id}`                                        | Cada uso: jugada, nombre y nivel en ese momento, resultado y fecha                            |
| `users/{uid}/saved/{playId}`                                   | Jugadas de otros que guardó. Es una referencia, no una copia                                  |
| `plays/{id}`                                                   | Jugadas de usuarios: autor, visibilidad, contenido, lugares, imagen y total de calificaciones |
| `officialPlays/{id}`                                           | Total de calificaciones de las jugadas del manual. Se crea con el primer voto                 |
| `plays/{id}/ratings/{uid}`, `officialPlays/{id}/ratings/{uid}` | El voto de cada persona                                                                       |
| `tips/{id}`                                                    | Tips: autor, visibilidad, categoría, título, texto e imagen                                   |

Las imágenes están en Storage, en `users/{uid}/images/`. El correo y la contraseña solo los tiene Firebase Authentication.

- **Los lugares son una lista** (`places`) con valores fijos, como `["bar", "cafe"]`. Al buscar uno también salen las de `donde-sea`. En Comunidad filtra Firestore; en las demás listas, la app.
- **Los contadores no se guardan:** se calculan con los usos de cada persona. Nadie más ve cuántas veces usaste una jugada ni cómo te fue.
- **El voto y el total cambian juntos.** El promedio es `ratingSum / ratingCount`.
- **La firma va copiada en cada jugada y tip.** Al cambiar el apodo se actualiza en todos.
- **Las fechas las pone el servidor,** salvo la de cada uso, que es la del dispositivo para que sirva sin conexión.

## Quién puede hacer qué

Lo deciden [`firestore.rules`](../firestore.rules) y [`storage.rules`](../storage.rules), no la app: aunque alguien se la salte, Firebase rechaza lo que no cumpla.

| Dato                     | Leer                              | Escribir                                                      |
| ------------------------ | --------------------------------- | ------------------------------------------------------------- |
| Perfil, usos y guardadas | Solo su dueño                     | Solo su dueño                                                 |
| Jugada o tip público     | Cualquiera con sesión             | Solo su autor                                                 |
| Jugada o tip privado     | Solo su autor                     | Solo su autor                                                 |
| Total de calificaciones  | Quien pueda ver la jugada         | Cambia solo junto con un voto y en la cantidad exacta         |
| Voto                     | Solo quien lo puso                | Uno por persona, de 1 a 5; se puede cambiar, no borrar        |
| Imagen                   | Su dueño, o quien tenga el enlace | Su dueño: JPEG de menos de 2 MB, sin reemplazar una existente |

Solo se pueden guardar jugadas de otros mientras sean públicas.

## En el código

| Archivo                                                                                                    | Qué hace                                                                    |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [`src/lib/firebase/`](../src/lib/firebase)                                                                 | Lo único que habla con Firebase. Los `*.client.ts` nunca llegan al servidor |
| [`src/lib/account.ts`](../src/lib/account.ts)                                                              | Crear cuenta, entrar, cambiar apodo y salir                                 |
| [`src/lib/image.ts`](../src/lib/image.ts)                                                                  | Reduce la foto a 1280 px y le quita los datos ocultos, como la ubicación    |
| [`src/hooks/use-session.tsx`](../src/hooks/use-session.tsx)                                                | Quién tiene la sesión abierta                                               |
| [`src/hooks/use-scoreboard.tsx`](../src/hooks/use-scoreboard.tsx)                                          | El marcador: en la cuenta con sesión, en memoria sin ella                   |
| [`src/hooks/use-user-plays.ts`](../src/hooks/use-user-plays.ts), [`use-tips.ts`](../src/hooks/use-tips.ts) | Listas, guardadas, calificaciones y formularios                             |
| [`src/data/limits.ts`](../src/data/limits.ts)                                                              | Largo máximo de cada campo                                                  |

El SDK se descarga solo cuando hace falta: sin sesión, unos 37 kB comprimidos de Auth; con sesión se suma Firestore, que pesa 167 kB.

**Sin conexión** el marcador funciona completo: lo registrado se queda en el dispositivo y se manda cuando vuelve la señal, aunque se cierre la app. Lo demás avisa que no hay conexión.

### Si vas a cambiar algo

- **Un límite de texto o una categoría de tips:** en `src/data` y en `firestore.rules`. Una prueba avisa si no coinciden.
- **Un lugar nuevo:** en [`places.ts`](../src/data/places.ts), en `boards.ts` (qué se dibuja en el pizarrón) y en `firestore.rules`. TypeScript y una prueba avisan si falta alguno.
- **Agregar una jugada al manual:** suma su `id` a `isOfficial()` en `firestore.rules`, o nadie podrá calificarla.
- **Un filtro nuevo en Comunidad o Tips:** cada combinación de filtros necesita su índice en `firestore.indexes.json`.

## Problemas comunes

| Qué pasa                                         | Causa probable                                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| "Las cuentas todavía no están disponibles"       | Falta un valor en el `.env` (la consola del navegador dice cuál) o reiniciar `npm run dev` |
| "Falta autorizar este dominio en Firebase"       | Paso 2                                                                                     |
| "No tienes permiso para hacer eso", en todo      | No se han publicado las reglas (paso 5)                                                    |
| "Algo salió mal" al abrir Comunidad, Mías o Tips | Falta un índice o sigue creándose. La consola del navegador trae el enlace                 |
| "No hay conexión" teniendo internet              | La base de Firestore no existe en ese proyecto (paso 3) o el `PROJECT_ID` está mal         |
| Todo funciona, menos subir imágenes              | Storage sin activar (paso 4) o sin reglas (paso 5)                                         |

## Pendientes conocidos

- **Las reglas se probaron con un simulador propio, no con el emulador de Firebase,** que necesita Java 25. Es lo primero que conviene hacer antes de abrir prod.
- **No hay forma de reportar contenido.** Por ahora, moderar es borrar desde la consola de Firebase.
- **No hay aviso de mayoría de edad,** y una de las categorías de tips es "sexo".
- **No se puede borrar la cuenta desde la app.**
- Al borrar una jugada, los votos individuales se quedan en la base, sin que nadie pueda verlos.
- Quien ya tenga el enlace de una imagen puede abrirla aunque la jugada se vuelva privada.
- El Marcador lee todos los usos de la persona. Con miles por persona, convendría guardar resúmenes.
