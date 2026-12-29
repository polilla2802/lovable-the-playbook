/** Reglas de un campo de texto para react-hook-form. Los espacios de los extremos no cuentan. */
export function textRules(max: number, missing?: string) {
  return {
    validate: (value: string) => {
      const length = value.trim().length;
      if (!length && missing) return missing;
      if (length > max) return `Máximo ${max} caracteres; llevas ${length}.`;
      return true;
    },
  };
}

/** Un paso por renglón, sin renglones vacíos. */
export function splitSteps(text: string) {
  return text
    .split("\n")
    .map((step) => step.trim())
    .filter(Boolean);
}
