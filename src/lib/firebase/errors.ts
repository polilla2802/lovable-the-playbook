const messages: Record<string, string> = {
  "auth/invalid-credential": "El correo o la contraseña no coinciden.",
  "auth/user-not-found": "El correo o la contraseña no coinciden.",
  "auth/wrong-password": "El correo o la contraseña no coinciden.",
  "auth/email-already-in-use": "Ya hay una cuenta con ese correo. Entra o recupera tu contraseña.",
  "auth/account-exists-with-different-credential":
    "Ese correo ya tiene cuenta con otro método. Entra con tu contraseña.",
  "auth/invalid-email": "Ese correo no parece válido.",
  "auth/weak-password": "Esa contraseña es muy fácil. Usa al menos 6 caracteres.",
  "auth/password-does-not-meet-requirements":
    "Esa contraseña es muy fácil. Prueba una más larga, con números y símbolos.",
  "auth/too-many-requests": "Demasiados intentos seguidos. Espera unos minutos.",
  "auth/user-disabled": "Esta cuenta está desactivada.",
  "auth/popup-blocked":
    "Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes e intenta de nuevo.",
  "auth/unauthorized-domain":
    "Falta autorizar este dominio en Firebase: Authentication, Configuración, Dominios autorizados.",
  "auth/operation-not-allowed": "Esta forma de entrar no está activada en Firebase.",
  "permission-denied": "No tienes permiso para hacer eso.",
  "storage/unauthorized": "No tienes permiso para subir esa imagen.",
  "resource-exhausted": "Se acabó la cuota de hoy. Intenta más tarde.",
  "image/unreadable": "No pudimos leer esa imagen. Prueba con una JPG o PNG.",
  offline: "No hay conexión. Revisa tu internet e intenta de nuevo.",
};
const offlineCodes = ["unavailable", "auth/network-request-failed", "storage/retry-limit-exceeded"];
/** La persona cerró la ventana de Google: no es un error que haya que anunciar. */
const cancelledCodes = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

/** Error propio con código, para que pase por los mismos mensajes que los de Firebase. */
export class AppError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

function codeOf(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : "";
}

export function isDenied(error: unknown) {
  return codeOf(error) === "permission-denied";
}

/** Mensaje para la persona, o null si ella misma canceló. */
export function errorMessage(error: unknown): string | null {
  const code = codeOf(error);
  if (cancelledCodes.includes(code)) return null;
  // Sin internet puede fallar hasta la descarga de Firebase, con un error que no trae código.
  if (offlineCodes.includes(code) || navigator.onLine === false) return messages["offline"] ?? null;
  return messages[code] ?? "Algo salió mal. Intenta de nuevo.";
}
