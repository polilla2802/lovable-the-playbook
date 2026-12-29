import { useId, useState, type Ref } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { limits } from "@/data/limits";
import { places, togglePlace } from "@/data/places";
import { levels } from "@/data/plays";
import { useSession } from "@/hooks/use-session";
import { useSavePlay } from "@/hooks/use-user-plays";
import { DEFAULT_ALIAS } from "@/lib/account";
import { errorMessage } from "@/lib/firebase/errors";
import type { PlayDraft } from "@/lib/firebase/plays.client";
import { splitSteps, textRules } from "@/lib/forms";
import type { Place, UserPlay, Visibility } from "@/types";
import { ChoiceGroup, Field, ImageField } from "./form-controls";

const max = limits.play;

type Values = Omit<PlayDraft, "steps"> & { steps: string };

/** A quién se le muestra y con qué firma. */
export function VisibilityField({
  value,
  onChange,
}: {
  value: Visibility;
  onChange: (value: Visibility) => void;
}) {
  const session = useSession();
  const alias = (session.status === "signedIn" && session.alias) || DEFAULT_ALIAS;
  return (
    <ChoiceGroup
      legend="¿Para quién es?"
      options={[
        { value: "private", label: "Solo para mí" },
        { value: "public", label: "Para todos" },
      ]}
      value={value}
      onChange={onChange}
      hint={
        value === "private"
          ? "Nadie más puede verlo. Puedes publicarlo después."
          : `Firmas como ${alias}; el apodo se cambia en Tu cuenta. No pongas nombres ni datos de nadie.`
      }
    />
  );
}

function PlacesField({
  value,
  onChange,
  error,
  ref,
}: {
  value: Place[];
  onChange: (value: Place[]) => void;
  error: string | undefined;
  ref: Ref<HTMLInputElement>;
}) {
  const note = useId();
  return (
    <fieldset className="field" aria-describedby={note}>
      <legend>¿Dónde se usa?</legend>
      {/* Arriba, porque debajo de tantas opciones el error no se vería. */}
      <p id={note} className={error ? "field-error" : "field-hint"}>
        {error ?? "Elige uno o varios. Así la encuentran al filtrar."}
      </p>
      <div className="choices several">
        {places.map((place, i) => {
          const selected = value.includes(place.value);
          return (
            <label key={place.value} className={selected ? "selected" : ""}>
              <input
                type="checkbox"
                ref={i === 0 ? ref : undefined}
                aria-invalid={Boolean(error)}
                checked={selected}
                onChange={() => onChange(togglePlace(value, place.value))}
              />
              {place.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PlayForm({ play }: { play: UserPlay | null }) {
  const router = useRouter();
  const save = useSavePlay(play);
  const [problem, setProblem] = useState<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    defaultValues: {
      type: play?.type ?? "piropo",
      name: play?.name ?? "",
      level: play?.level ?? 1,
      places: play?.places ?? [],
      line: play?.line ?? "",
      steps: play?.steps?.join("\n") ?? "",
      closing: play?.closing ?? "",
      exit: play?.exit ?? "",
      visibility: play?.visibility ?? "private",
      image: play?.image ?? null,
    },
  });
  const type = useWatch({ control, name: "type" });

  const submit = handleSubmit(async (values) => {
    setProblem(null);
    try {
      const id = await save.mutateAsync({
        ...values,
        name: values.name.trim(),
        line: values.line.trim(),
        steps: values.type === "situación" ? splitSteps(values.steps) : [],
        closing: values.closing.trim(),
        exit: values.exit.trim(),
      });
      toast(values.visibility === "public" ? "Publicada. Ya la pueden ver todos." : "Guardada.");
      if (play && router.history.canGoBack()) router.history.back();
      else
        await router.navigate({
          to: "/jugadas/$id",
          params: { id },
          search: { lista: "mias" },
          replace: true,
        });
    } catch (error) {
      console.error(error);
      setProblem(errorMessage(error));
    }
  });

  return (
    <form className="user-form" onSubmit={(event) => void submit(event)} noValidate>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ChoiceGroup
            legend="¿Qué es?"
            options={[
              { value: "piropo", label: "Piropo" },
              { value: "situación", label: "Situación" },
            ]}
            value={field.value}
            onChange={field.onChange}
            hint={
              type === "piropo" ? "Una frase y ya." : "Una frase con plan: pasos, amigos, utilería."
            }
          />
        )}
      />
      <Field label="Nombre de la jugada" error={errors.name?.message}>
        {(props) => (
          <Input
            {...props}
            placeholder="La Encuesta"
            {...register("name", textRules(max.name, "Toda jugada merece un nombre."))}
          />
        )}
      </Field>
      <Controller
        control={control}
        name="level"
        render={({ field }) => (
          <ChoiceGroup
            legend="Dificultad"
            options={levels.map(({ level, numeral }) => ({ value: level, label: numeral }))}
            value={field.value}
            onChange={field.onChange}
            hint={levels.find(({ level }) => level === field.value)?.description}
          />
        )}
      />
      <Controller
        control={control}
        name="places"
        rules={{
          validate: (value) => value.length > 0 || "Di dónde se usa, aunque sea donde sea.",
        }}
        render={({ field, fieldState }) => (
          <PlacesField
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            ref={field.ref}
          />
        )}
      />
      <Field label="La frase" error={errors.line?.message}>
        {(props) => (
          <Textarea
            {...props}
            rows={3}
            {...register("line", textRules(max.line, "Sin frase no hay jugada."))}
          />
        )}
      </Field>
      {type === "situación" && (
        <Field label="El plan" hint="Un paso por renglón." error={errors.steps?.message}>
          {(props) => (
            <Textarea
              {...props}
              rows={4}
              {...register("steps", {
                validate: (value) => {
                  const steps = splitSteps(value);
                  if (!steps.length) return "Escribe al menos un paso.";
                  if (steps.length > max.steps) return `Máximo ${max.steps} pasos.`;
                  return (
                    steps.join("").length <= max.stepsText || "El plan es muy largo. Resúmelo."
                  );
                },
              })}
            />
          )}
        </Field>
      )}
      <Field
        label="El cierre (opcional)"
        hint="Cómo pides su número o su Instagram."
        error={errors.closing?.message}
      >
        {(props) => <Textarea {...props} rows={2} {...register("closing", textRules(max.reply))} />}
      </Field>
      <Field
        label="La retirada (opcional)"
        hint="Qué dices si no le interesa."
        error={errors.exit?.message}
      >
        {(props) => <Textarea {...props} rows={2} {...register("exit", textRules(max.reply))} />}
      </Field>
      <Controller
        control={control}
        name="image"
        render={({ field }) => <ImageField value={field.value} onChange={field.onChange} />}
      />
      <Controller
        control={control}
        name="visibility"
        render={({ field }) => <VisibilityField value={field.value} onChange={field.onChange} />}
      />
      {problem && (
        <p className="form-problem" role="alert">
          {problem}
        </p>
      )}
      <button className="primary-button" disabled={save.isPending}>
        {save.isPending ? "GUARDANDO…" : "GUARDAR JUGADA"} <ArrowRight size={22} />
      </button>
    </form>
  );
}
