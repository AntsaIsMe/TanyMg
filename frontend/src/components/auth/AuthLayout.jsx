/**
 * Gabarit commun des écrans d'authentification : panneau de marque à gauche
 * et formulaire en colonne à droite. Le panneau disparaît sous `lg`.
 * Le formulaire est centré horizontalement et verticalement à tous les formats.
 */
import logo from '../../assets/Logo.png';

const BUBBLES = [
  { className: 'size-56 -left-16 -top-16 bg-secondary/20', delay: '0s', duration: '9s' },
  { className: 'size-72 -right-20 top-20 bg-secondary/10', delay: '1.8s', duration: '11s' },
  { className: 'size-64 -bottom-24 -left-12 bg-secondary/15', delay: '3.2s', duration: '10s' },
  { className: 'size-40 right-6 -bottom-10 bg-secondary/20', delay: '2.4s', duration: '8s' },
];

/** Bulles du fond blanc : même teinte, opacité pleine pour rester lisibles sur blanc. */
const PAGE_BUBBLES = [
  { className: 'size-72 -top-28 -left-24 bg-secondary', delay: '0.6s', duration: '12s' },
  { className: 'size-56 -bottom-24 -right-16 bg-secondary', delay: '2.2s', duration: '10s' },
  { className: 'size-40 top-24 -right-10 bg-secondary', delay: '4s', duration: '13s' },
  { className: 'size-24 bottom-1/4 left-10 bg-secondary', delay: '1.2s', duration: '9s' },
];

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-full flex-col bg-bg lg:grid lg:grid-cols-[3fr_7fr]">
      <aside className="relative hidden overflow-hidden bg-primary lg:flex lg:items-center lg:justify-center lg:p-10 xl:p-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {BUBBLES.map((bubble) => (
            <span
              key={bubble.className}
              className={`bubble-drift absolute rounded-full ${bubble.className}`}
              style={{ animationDelay: bubble.delay, animationDuration: bubble.duration }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col items-center text-center">
          <img
            src={logo}
            alt=""
            width="112"
            height="112"
            className="brand-float size-28 brightness-0 invert"
          />
          <p className="mt-6 text-3xl font-semibold tracking-tight text-white">
            Tany<span className="font-light">.mg</span>
          </p>
        </div>
      </aside>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-bg px-5 py-8 sm:px-8 md:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {PAGE_BUBBLES.map((bubble) => (
            <span
              key={bubble.className}
              className={`bubble-drift absolute rounded-full ${bubble.className}`}
              style={{ animationDelay: bubble.delay, animationDuration: bubble.duration }}
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-sm lg:max-w-[60%]">{children}</div>
      </div>
    </div>
  );
}
