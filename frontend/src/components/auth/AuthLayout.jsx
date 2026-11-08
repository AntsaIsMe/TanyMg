/**
 * Gabarit commun des écrans d'authentification : panneau d'accroche à gauche
 * et formulaire en colonne à droite. Le panneau disparaît sous `lg`.
 */
export default function AuthLayout({ asideTitle, children }) {
  return (
    <div className="grid min-h-full bg-bg lg:grid-cols-[3fr_7fr]">
      <aside className="hidden items-center bg-secondary p-10 lg:flex xl:p-14">
        <p className="max-w-xs text-3xl font-semibold leading-tight text-primary-strong xl:text-4xl">
          {asideTitle}
        </p>
      </aside>

      <div className="flex items-start justify-center px-5 pb-8 pt-4 sm:px-8 md:items-center md:py-10">
        <div className="w-full max-w-sm lg:max-w-[60%]">{children}</div>
      </div>
    </div>
  );
}
