/**
 * Largo máximo de cada campo, en caracteres. firestore.rules repite estos números porque es
 * quien los hace cumplir; una prueba avisa si dejan de coincidir.
 */
export const limits = {
  alias: 30,
  play: { name: 60, line: 300, reply: 300, steps: 6, stepsText: 900 },
  tip: { title: 80, content: 3000 },
} as const;
