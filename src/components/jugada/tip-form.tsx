import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { limits } from "@/data/limits";
import { tipCategories } from "@/data/play-search";
import { useSaveTip } from "@/hooks/use-tips";
import { errorMessage } from "@/lib/firebase/errors";
import type { TipDraft } from "@/lib/firebase/tips.client";
import { textRules } from "@/lib/forms";
import type { Tip } from "@/types";
import { ChoiceGroup, Field, ImageField } from "./form-controls";
import { VisibilityField } from "./play-form";

export function TipForm({ tip }: { tip: Tip | null }) {
  const router = useRouter();
  const save = useSaveTip(tip);
  const [problem, setProblem] = useState<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TipDraft>({
    defaultValues: {
      category: tip?.category ?? "seducción",
      title: tip?.title ?? "",
      content: tip?.content ?? "",
      visibility: tip?.visibility ?? "private",
      image: tip?.image ?? null,
    },
  });

  const submit = handleSubmit(async (values) => {
    setProblem(null);
    try {
      const id = await save.mutateAsync({
        ...values,
        title: values.title.trim(),
        content: values.content.trim(),
      });
      toast(values.visibility === "public" ? "Publicado. Ya lo pueden ver todos." : "Guardado.");
      if (tip && router.history.canGoBack()) router.history.back();
      else
        await router.navigate({
          to: "/tips/$id",
          params: { id },
          search: { lista: "mios" },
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
        name="category"
        render={({ field }) => (
          <ChoiceGroup
            legend="¿De qué trata?"
            options={tipCategories}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Field label="Título" error={errors.title?.message}>
        {(props) => (
          <Input
            {...props}
            placeholder="Llega cinco minutos antes"
            {...register("title", textRules(limits.tip.title, "Ponle un título."))}
          />
        )}
      </Field>
      <Field label="El tip" error={errors.content?.message}>
        {(props) => (
          <Textarea
            {...props}
            rows={8}
            {...register("content", textRules(limits.tip.content, "Falta el tip."))}
          />
        )}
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
        {save.isPending ? "GUARDANDO…" : "GUARDAR TIP"} <ArrowRight size={22} />
      </button>
    </form>
  );
}
