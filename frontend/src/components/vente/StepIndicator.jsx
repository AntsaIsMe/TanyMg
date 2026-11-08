import { Check } from 'lucide-react';

/**
 * Progression du formulaire : la pastille cochée porte un état qui ne dépend
 * pas uniquement de la couleur (R-39), le segment se remplit à chaque étape.
 */
export default function StepIndicator({ steps, current }) {
  const total = steps.length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Étape {current + 1} sur {total}
        </p>
        <p className="text-sm font-semibold text-primary-strong">{steps[current]}</p>
      </div>

      <ol className="flex items-start" aria-label="Progression du formulaire">
        {steps.map((title, index) => {
          const done = index < current;
          const active = index === current;

          return (
            <li
              key={title}
              className="min-w-0 flex-1 last:flex-none"
              aria-current={active ? 'step' : undefined}
            >
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-300 ${
                    done
                      ? 'border-primary-strong bg-primary-strong text-bg'
                      : active
                        ? 'border-primary bg-bg text-primary-strong ring-2 ring-primary/25'
                        : 'border-primary/25 bg-bg text-gray-500'
                  }`}
                >
                  {done ? <Check className="size-4" /> : index + 1}
                </span>

                {index < total - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-0.5 flex-1 rounded-full transition-colors duration-300 ${
                      done ? 'bg-primary' : 'bg-primary/15'
                    }`}
                  />
                )}
              </div>

              <span
                className={`mt-1.5 hidden truncate pr-2 text-xs sm:block ${
                  active ? 'font-semibold text-primary-strong' : 'text-gray-500'
                }`}
              >
                {title}
              </span>
              <span className="sr-only">
                {done ? ', terminée' : active ? ', en cours' : ', à venir'}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
