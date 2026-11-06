import { useState } from "react";
import { Eye, EyeOff, Key, LogIn } from "lucide-react";

const palette = {
  "--color-bg": "#ffffff",
  "--color-primary": "#179D75",
  "--color-primary-strong": "#0f6b4f",
  "--color-secondary": "#f2fdf5",
};

// Saisie locale malgache : affiche "034 12 345 67" (un numéro collé en +261 est converti en 0XX)
const formatPhone = (value) => {
  let d = value.replace(/\D/g, "");
  if (d.startsWith("261")) d = `0${d.slice(3)}`;
  d = d.slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10)]
    .filter(Boolean)
    .join(" ");
};

// Mobiles : 32/37 (Orange), 33 (Airtel), 34/38 (Telma)
const isValidPhone = (formatted) => /^03[23478]\d{7}$/.test(formatted.replace(/\s/g, ""));

/*
  Répartition 60 / 30 / 10 :
  - 60 % : blanc (fond de page, zone du formulaire)
  - 30 % : secondary (panneau latéral desktop)
  - 10 % : primary / primary-strong (bouton, liens, focus, accents)
*/
export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!isValidPhone(phone)) next.phone = "Entrez un numéro valide (ex. 034 12 345 67).";
    if (password.length < 6) next.password = "Le mot de passe doit contenir au moins 6 caractères.";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
  };

  const inputBase =
    "w-full rounded-lg border px-4 py-3 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary";

  const link =
    "rounded font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <div
      style={palette}
      className="grid min-h-screen bg-bg lg:grid-cols-[3fr_7fr]"
    >
      {/* Panneau secondaire : desktop uniquement (~30 %) */}
      <aside className="hidden items-center bg-secondary p-10 lg:flex xl:p-14">
        <div className="max-w-xs">
          <span className="mb-6 block h-1 w-12 rounded-full bg-primary" />
          <h2 className="text-3xl font-semibold leading-tight text-primary xl:text-4xl">
            Content de vous revoir.
          </h2>
        </div>
      </aside>

      {/* Formulaire (~60 %) : en haut sur mobile, centré dès md */}
      <main className="flex items-start justify-center px-5 pb-8 pt-4 sm:px-8 md:items-center md:py-10">
        <div className="w-full max-w-sm">
          <h1 className="flex items-center gap-2.5 text-3xl font-semibold text-primary">
            Connexion
          </h1>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-gray-700">
                Numéro de téléphone / WhatsApp
              </label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="034 12 345 67"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                className={`${inputBase} ${errors.phone ? "border-red-500" : "border-primary/20"}`}
              />
              {errors.phone && (
                <p id="phone-error" className="mt-1.5 text-sm text-red-600">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Mot de passe
                </label>
                <a href="/mot-de-passe-oublie" className={`text-sm ${link}`}>
                  Mot de passe oublié ?
                </a>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputBase} pr-12 ${errors.password ? "border-red-500" : "border-primary/20"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-primary transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
              className="w-full rounded-lg bg-primary px-4 py-3.5 text-base font-semibold text-white transition hover:bg-primary hover:shadow-md hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 active:scale-[0.99] active:shadow-md active:shadow-primary/20 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
            >
              {loading ? "Connexion…" : "Se connecter"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Pas encore de compte ?{" "}
            <a href="/register" className={link}>
              Créer un compte
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}