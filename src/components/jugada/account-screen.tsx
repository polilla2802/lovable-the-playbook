import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowRight, Bookmark, ChevronRight, Layers, Lightbulb, Trophy } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { limits } from "@/data/limits";
import { useSession, type Session } from "@/hooks/use-session";
import {
  renameUser,
  resetPassword,
  signIn,
  signInWithGoogle,
  signOut,
  signUp,
} from "@/lib/account";
import { errorMessage } from "@/lib/firebase/errors";
import { textRules } from "@/lib/forms";
import { Field } from "./form-controls";
import { PageHeading } from "./screens";
import { Waiting } from "./states";

type Mode = "entrar" | "crear" | "recuperar";

const submitLabels: Record<Mode, string> = {
  entrar: "ENTRAR",
  crear: "CREAR MI CUENTA",
  recuperar: "MANDARME EL ENLACE",
};

const emailRules = {
  validate: (value: string) => /^\S+@\S+\.\S+$/.test(value.trim()) || "Escribe tu correo completo.",
};

function SignInForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<Mode>("entrar");
  const [problem, setProblem] = useState<string | null>(null);
  const [linkSent, setLinkSent] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { alias: "", email: "", password: "" }, shouldUnregister: true });

  const change = (next: Mode) => {
    setMode(next);
    setProblem(null);
    setLinkSent(false);
    clearErrors();
  };
  const attempt = async (action: () => Promise<void>) => {
    setProblem(null);
    try {
      await action();
    } catch (error) {
      console.error(error);
      setProblem(errorMessage(error));
    }
  };
  const submit = handleSubmit((values) =>
    attempt(async () => {
      const email = values.email.trim();
      if (mode === "recuperar") {
        await resetPassword(email);
        setLinkSent(true);
        return;
      }
      if (mode === "crear") await signUp(values.alias.trim(), email, values.password);
      else await signIn(email, values.password);
      onSignedIn();
    }),
  );
  const google = async () => {
    setGoogleBusy(true);
    await attempt(async () => {
      await signInWithGoogle();
      onSignedIn();
    });
    setGoogleBusy(false);
  };
  const busy = isSubmitting || googleBusy;

  return (
    <>
      <div className="level-tabs" role="group" aria-label="Entrar o crear cuenta">
        {(
          [
            { value: "entrar", label: "Ya tengo cuenta" },
            { value: "crear", label: "Soy nuevo" },
          ] as const
        ).map((o) => (
          <button
            key={o.value}
            className={mode === o.value ? "selected" : ""}
            aria-pressed={mode === o.value}
            onClick={() => change(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <form className="user-form" onSubmit={(event) => void submit(event)} noValidate>
        {mode === "recuperar" && (
          <p className="form-intro">
            Escribe tu correo y te mandamos un enlace para cambiar tu contraseña.
          </p>
        )}
        {mode === "crear" && (
          <Field label="Apodo" hint="Así firmas lo que publiques." error={errors.alias?.message}>
            {(props) => (
              <Input
                {...props}
                autoComplete="nickname"
                {...register("alias", textRules(limits.alias, "Escribe un apodo."))}
              />
            )}
          </Field>
        )}
        <Field label="Correo" error={errors.email?.message}>
          {(props) => (
            <Input
              {...props}
              type="email"
              autoComplete="email"
              inputMode="email"
              {...register("email", emailRules)}
            />
          )}
        </Field>
        {mode !== "recuperar" && (
          <Field
            label="Contraseña"
            hint={mode === "crear" ? "Al menos 6 caracteres." : undefined}
            error={errors.password?.message}
          >
            {(props) => (
              <Input
                {...props}
                type="password"
                autoComplete={mode === "crear" ? "new-password" : "current-password"}
                {...register("password", {
                  validate: (value) =>
                    mode === "crear"
                      ? value.length >= 6 || "Usa al menos 6 caracteres."
                      : value.length > 0 || "Escribe tu contraseña.",
                })}
              />
            )}
          </Field>
        )}
        {problem && (
          <p className="form-problem" role="alert">
            {problem}
          </p>
        )}
        {linkSent && (
          <p className="form-intro" role="status">
            Si ese correo tiene cuenta, el enlace va en camino. Revisa también el spam.
          </p>
        )}
        <button className="primary-button" disabled={busy}>
          {isSubmitting ? "UN MOMENTO…" : submitLabels[mode]} <ArrowRight size={19} />
        </button>
      </form>
      {mode === "entrar" && (
        <button className="text-link" onClick={() => change("recuperar")}>
          Olvidé mi contraseña
        </button>
      )}
      {mode === "recuperar" ? (
        <button className="text-link" onClick={() => change("entrar")}>
          Regresar
        </button>
      ) : (
        <>
          <p className="divider">O</p>
          <button className="secondary-button" disabled={busy} onClick={() => void google()}>
            <img src="/google-g.svg" alt="" width={18} height={18} /> Continuar con Google
          </button>
        </>
      )}
    </>
  );
}

function AliasForm({ uid, alias }: { uid: string; alias: string | null }) {
  // null: no ha escrito nada, así que se ve el apodo de su perfil en cuanto carga.
  const [typed, setTyped] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const value = typed ?? alias ?? "";
  const submit = async () => {
    const valid = textRules(limits.alias, "Escribe un apodo.").validate(value);
    setProblem(valid === true ? null : valid);
    if (valid !== true) return;
    setSaving(true);
    try {
      await renameUser(uid, value.trim());
      setTyped(null);
      toast("Listo. Ahora firmas con ese apodo.");
    } catch (error) {
      console.error(error);
      setProblem(errorMessage(error));
    }
    setSaving(false);
  };
  return (
    <form
      className="user-form"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      noValidate
    >
      <Field
        label="Apodo"
        hint="Es público: aparece en lo que publiques. Si lo cambias, cambia en todo."
        error={problem ?? undefined}
      >
        {(props) => (
          <Input
            {...props}
            autoComplete="nickname"
            value={value}
            onChange={(event) => setTyped(event.target.value)}
          />
        )}
      </Field>
      <button className="secondary-button" disabled={saving || value.trim() === (alias ?? "")}>
        {saving ? "Cambiando…" : "Cambiar apodo"}
      </button>
    </form>
  );
}

function Profile({ session }: { session: Extract<Session, { status: "signedIn" }> }) {
  const [leaving, setLeaving] = useState(false);
  return (
    <>
      <PageHeading
        label="EL TITULAR DE ESTA CUENTA"
        title={session.alias ?? "Tu cuenta"}
        subtitle={session.email ?? ""}
      />
      <nav className="account-links" aria-label="Lo tuyo">
        <Link to="/jugadas" search={{ lista: "mias" }}>
          <Layers size={19} strokeWidth={1.5} /> Mis jugadas <ChevronRight size={18} />
        </Link>
        <Link to="/jugadas" search={{ lista: "guardadas" }}>
          <Bookmark size={19} strokeWidth={1.5} /> Jugadas guardadas <ChevronRight size={18} />
        </Link>
        <Link to="/tips" search={{ lista: "mios" }}>
          <Lightbulb size={19} strokeWidth={1.5} /> Mis tips <ChevronRight size={18} />
        </Link>
        <Link to="/marcador">
          <Trophy size={19} strokeWidth={1.5} /> Mi marcador <ChevronRight size={18} />
        </Link>
      </nav>
      <AliasForm uid={session.uid} alias={session.alias} />
      <button
        className="text-link"
        disabled={leaving}
        onClick={() => {
          setLeaving(true);
          signOut().catch((error: unknown) => {
            console.error(error);
            toast(errorMessage(error));
            setLeaving(false);
          });
        }}
      >
        {leaving ? "Cerrando…" : "Cerrar sesión"}
      </button>
    </>
  );
}

/** `returnTo` es la pantalla desde la que se pidió entrar. */
export function AccountScreen({ returnTo }: { returnTo: string | undefined }) {
  const session = useSession();
  const router = useRouter();
  const comeBack = () => {
    if (!returnTo) return;
    if (router.history.canGoBack()) router.history.back();
    else router.history.replace(returnTo);
  };
  if (session.status === "signedIn")
    return (
      <main className="section-screen">
        <Profile session={session} />
      </main>
    );
  return (
    <main className="section-screen">
      <PageHeading
        label="PARA QUE NO SE QUEDE EN ANÉCDOTA"
        title="Tu cuenta"
        subtitle="Tus jugadas y tu marcador, a salvo de tu memoria."
      />
      {session.status === "loading" ? (
        <Waiting />
      ) : session.status === "off" ? (
        <p className="quiet-empty">Las cuentas todavía no están disponibles.</p>
      ) : (
        <SignInForm onSignedIn={comeBack} />
      )}
    </main>
  );
}
