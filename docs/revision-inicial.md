# Revisión inicial

Estado de lo que entregó Lovable en el commit `11da9eb`, revisado el 28 de diciembre de 2026. Se leyó el código completo y se probó la app en Chrome, emulando teléfonos de 320, 360, 390 y 430 px de ancho. **Nada de lo que aparece aquí está corregido todavía.**

## Lo que se cumplió

- Los textos de las 12 jugadas, los 4 niveles y los 6 capítulos son idénticos a los del prompt, y los totales dan 62 / 29 / 33 / 47%.
- Las 12 fichas y los 6 capítulos abren con su contenido completo y sin errores en la consola.
- "La usé", el resultado y "Deshacer" actualizan la ficha, la lista, Inicio y el Marcador al mismo tiempo.
- La paleta es exacta, están las 5 fuentes y existen los 11 componentes con los nombres pedidos.
- No hay scroll horizontal, ni siquiera a 320 px. Los paneles se cierran con el botón, deslizando o con "atrás".
- Las 11 pruebas pasan y no hay errores de tipos.

## Fallas

1. **Los filtros se pierden al abrir una jugada.** Si filtras por nivel III y abres una ficha, al cerrarla vuelves a la lista completa. Además, después de cerrar con la X, el botón "atrás" abre la ficha otra vez, y si la abriste desde Inicio terminas en Jugadas. La causa es que cerrar siempre navega a `/jugadas` en lugar de regresar ([`play-sheet.tsx`](../src/components/jugada/play-sheet.tsx#L41)) y que la lista de fondo se dibuja sin filtros ([`jugadas.$id.tsx`](../src/routes/jugadas.$id.tsx#L18)).
2. **"Dame otra jugada" no se ve al abrir la app.** En teléfonos de 390×844 o menos, el botón principal queda debajo de la barra inferior y hay que hacer scroll para encontrarlo.
3. **El sello casi no se ve.** "ANOTADA" y "BATEADO" aparecen al final del panel, fuera de la vista, en lugar de caer sobre la ficha. Además dice "ANOTADA" aunque respondas "Todavía no sé" ([`play-sheet.tsx`](../src/components/jugada/play-sheet.tsx#L55)).
4. **El capítulo 4 muestra una instrucción del prompt.** Su texto empieza con "semáforo visual.", que era una indicación para Lovable, y eso mismo aparece como resumen en el índice ([`tips.ts`](../src/data/tips.ts#L28)).
5. **`/jugadas?level=3` muestra la lista vacía.** La app genera `?level=%223%22` y solo entiende ese formato, así que un enlace escrito a mano no funciona ([`jugadas.index.tsx`](../src/routes/jugadas.index.tsx#L5)).
6. **`npm run preview` responde con error 500.** La configuración de Lovable solo carga Nitro al construir. La alternativa está en [Stack](stack.md#probar-la-versión-de-producción-en-tu-computadora).
7. **En Windows, el build y las pruebas dependen de cómo se abrió la terminal.** Si la ruta empieza con `c:` minúscula, el build sale sin fuentes y `npm test` falla. Cómo evitarlo está en [Stack](stack.md#precaución-en-windows).

## Diferencias con el prompt

- **Los pizarrones tácticos se repiten.** Eran el elemento distintivo, pero solo hay 8 diagramas distintos para 12 jugadas y 3 trayectos en total. Tú y ella siempre están en el mismo lugar, aparecen amigos en jugadas que no los mencionan y la descripción para lectores de pantalla dice "rodeando la barra" aunque haya una mesa.
- **El semáforo del capítulo 4 no tiene amarillo.** Esa señal sale en café, porque el dorado no se lee sobre papel.
- **Hay texto más chico de lo pedido.** Crimson Pro debía medir al menos 17 px y baja hasta 12 en notas; Cinzel debía medir al menos 12 y hay un caso de 10.
- **Algunas áreas táctiles miden menos de 48 px:** las pestañas de nivel (45 de alto), "Todo" (28 de ancho), el logo (23 de alto) y los enlaces de jugadas destacadas del Marcador (21 de alto).
- **"Nivel III" y "Capítulo 2" usan Bebas Neue**, no Cinzel, y el marco déco solo está en Inicio, no en los capítulos.

## Detalles menores

- Los avisos usan la fuente del sistema y esquinas de 8 px.
- El ícono de "La usé" queda pegado al borde del botón ([`styles.css`](../src/styles.css#L1187)).
- Dice "1 éxitos" y "1 usos" en singular.
- "El Honesto" se copia con el texto "[tu nombre]" sin reemplazar.
- Falta la imagen de vista previa para compartir enlaces y todas las páginas tienen la misma descripción.
- Una jugada que no existe responde con código 200 en lugar de 404.
- La pantalla de error grave del servidor está en inglés y con fondo blanco ([`error-page.ts`](../src/lib/error-page.ts)).
- Los márgenes para la zona segura del iPhone no tienen efecto mientras falte `viewport-fit=cover` ([`__root.tsx`](../src/routes/__root.tsx#L87)). No se probó en un iPhone.
- `npm run lint` marca 4 errores de formato, que se corrigen con `npx eslint . --fix`.

## Por decidir

1. **Dónde guardar el marcador.** Es el corazón de la app y hoy se borra al recargar. El navegador (`localStorage`) alcanza para una persona en un dispositivo; Supabase, con Lovable, sirve para tener cuentas y varios dispositivos. En ambos casos hay que quitar los números de ejemplo, porque lo que registras se suma a ellos.
2. **Qué nombre se muestra.** El proyecto se llama The Playbook (La Jugada), pero la app solo dice "La Jugada". El prompt pedía no usar nombres de la serie y "The Playbook" es el título del libro: conviene revisarlo antes de publicar la app con ese nombre.
3. **Cómo manejar los lugares.** No hay jugadas para la playa ni para la calle, y no se puede filtrar por lugar. Hoy `place` es texto libre ("bar o café"); para filtrar tendría que ser una lista de lugares.
4. **Qué significa "la más bateada".** Cuenta fallos totales, así que castiga a la más usada: gana La Encuesta, con 5 fallos y 58% de efectividad, y no La Regadera, que falló 4 de 5.
5. **npm o Bun.** Hay un archivo de versiones de cada uno y ya no coinciden.
6. **CSS propio o Tailwind.** El diseño vive en unas 1,500 líneas de CSS. Conviene elegir un camino antes de sumar pantallas, para no mezclar los dos.
