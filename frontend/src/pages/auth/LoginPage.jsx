import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../auth/authContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [numero, setNumero] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!/^\d+$/.test(numero)) {
      next.numero = "Entrez votre numéro de compte, chiffres uniquement.";
    }
    if (password.length < 6) {
      next.password = "Le mot de passe doit contenir au moins 6 caractères.";
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const next = validate();
    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await signIn({ numero: Number(numero), password });
      navigate("/", { replace: true });
    } catch (error) {
      setSubmitError(
        error.status === 401
          ? "Numéro ou mot de passe incorrect."
          : error.message || "Connexion impossible. Réessayez."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    "w-full rounded-lg border bg-bg px-4 py-3 text-base text-gray-900 transition placeholder:text-gray-500 focus-visible:border-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong";

  return (
    <div className="grid min-h-full bg-bg lg:grid-cols-[3fr_7fr]">
      <aside className="hidden items-center bg-secondary p-10 lg:flex xl:p-14">
        <h2 className="max-w-xs text-3xl font-semibold leading-tight text-primary-strong xl:text-4xl">
          Content de vous revoir.
        </h2>
      </aside>

      <div className="flex items-start justify-center px-5 pb-8 pt-4 sm:px-8 md:items-center md:py-10">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold text-primary-strong">
            Connexion
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Utilisez le numéro de votre compte et votre mot de passe.
          </p>

          {submitError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {submitError}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="numero"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Numéro de compte
              </label>
              <input
                id="numero"
                type="text"
                inputMode="numeric"
                autoComplete="username"
                spellCheck={false}
                value={numero}
                onChange={(event) => setNumero(event.target.value.trim())}
                aria-invalid={Boolean(errors.numero)}
                aria-describedby={errors.numero ? "numero-error" : undefined}
                className={`${inputBase} ${
                  errors.numero ? "border-red-500" : "border-primary/20"
                }`}
              />
              {errors.numero && (
                <p id="numero-error" className="mt-1.5 text-sm text-red-600">
                  {errors.numero}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputBase} pr-12 ${
                    errors.password ? "border-red-500" : "border-primary/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-lg text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1.5 text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="w-full cursor-pointer rounded-lg bg-primary-strong px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
