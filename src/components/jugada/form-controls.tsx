import { useEffect, useId, useState, type ReactNode } from "react";
import { ImagePlus, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import type { StoredImage } from "@/types";

interface ControlProps {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string;
}

/** Etiqueta, control y su nota. El error toma el lugar de la nota. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | undefined;
  children: (control: ControlProps) => ReactNode;
}) {
  const id = useId();
  const note = `${id}-nota`;
  return (
    <div className="field">
      <Label htmlFor={id}>{label}</Label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note })}
      <p id={note} className={error ? "field-error" : "field-hint"}>
        {error ?? hint}
      </p>
    </div>
  );
}

export function ChoiceGroup<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  hint,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: ReactNode;
}) {
  const name = useId();
  return (
    <fieldset className="field choice-group">
      <legend>{legend}</legend>
      <div className="choices">
        {options.map((option) => (
          <label key={option.value} className={option.value === value ? "selected" : ""}>
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <p className="field-hint">{hint}</p>
    </fieldset>
  );
}

function usePreview(value: File | StoredImage | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!(value instanceof File)) {
      setUrl(value?.url ?? null);
      return undefined;
    }
    const preview = URL.createObjectURL(value);
    setUrl(preview);
    return () => URL.revokeObjectURL(preview);
  }, [value]);
  return url;
}

export function ImageField({
  value,
  onChange,
}: {
  value: File | StoredImage | null;
  onChange: (value: File | null) => void;
}) {
  const id = useId();
  const preview = usePreview(value);
  return (
    <div className="field">
      <Label htmlFor={id}>Imagen (opcional)</Label>
      {/* Sin HEIC en la lista, el iPhone convierte sus fotos a JPEG antes de entregarlas. */}
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-describedby={`${id}-nota`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onChange(file);
          event.target.value = "";
        }}
      />
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="Vista previa" />
          <button type="button" aria-label="Quitar imagen" onClick={() => onChange(null)}>
            <X size={23} />
          </button>
        </div>
      ) : (
        <label className="image-picker" htmlFor={id}>
          <ImagePlus size={23} strokeWidth={1.5} /> Elegir imagen
        </label>
      )}
      <p id={`${id}-nota`} className="field-hint">
        No subas fotos de otras personas sin su permiso.
      </p>
    </div>
  );
}
