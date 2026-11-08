import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useVenteForm } from '../hooks/useVenteForm';
import { PIECES_VENTE } from '../constants/vente';
import StepIndicator from '../components/vente/StepIndicator';
import StepShell from '../components/vente/StepShell';
import StepIdentite from '../components/vente/StepIdentite';
import StepTerrain from '../components/vente/StepTerrain';
import StepPrixSurface from '../components/vente/StepPrixSurface';
import StepPieces from '../components/vente/StepPieces';
import StepStatutFoncier from '../components/vente/StepStatutFoncier';
import Alert from '../components/vente/Alert';
import Button from '../components/vente/Button';

const STEPS = [
  'Identité',
  'Terrain',
  'Prix & Surface',
  'Pièces',
  'Statut foncier',
];

/** Ce que chaque étape attend du vendeur, dit en une phrase. */
const STEP_INTENTS = [
  'Votre CIN et votre qualité de vendeur permettent de vérifier qui dépose le dossier.',
  'La localisation guide le géomètre. Région, commune puis fokontany.',
  'Le prix que vous demandez. La surface déclarée reste indicative : le géomètre mesure la surface réelle.',
  'Les documents qui appuient votre situation juridique. Une photo ou un PDF suffit.',
  'Le statut du terrain, puis vos engagements avant l’envoi.',
];

const PARCOURS = [
  {
    title: 'Vous déposez',
    text: 'Le dossier part avec vos pièces et vos engagements.',
  },
  {
    title: 'Un administrateur vérifie',
    text: 'Les informations sont contrôlées avant la suite.',
  },
  {
    title: 'Le géomètre mesure',
    text: 'La surface réelle du terrain est relevée sur place.',
  },
];

const SECONDARY_LINK =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-primary/40 bg-bg px-4 py-2.5 text-sm font-semibold text-primary-strong transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

export default function SellPage() {
  const {
    values,
    errors,
    step,
    direction,
    status,
    submitError,
    setValue,
    setDocuments,
    setEngagement,
    next,
    prev,
    submit,
  } = useVenteForm(STEPS.length);

  const isLast = step === STEPS.length - 1;
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  // Le titre de l'étape prend le focus : le changement est annoncé et les
  // erreurs de l'étape suivante ne restent pas hors écran.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case 0:
        return <StepIdentite values={values} errors={errors} setValue={setValue} />;
      case 1:
        return <StepTerrain values={values} errors={errors} setValue={setValue} />;
      case 2:
        return <StepPrixSurface values={values} errors={errors} setValue={setValue} />;
      case 3:
        return <StepPieces values={values} errors={errors} setDocuments={setDocuments} />;
      case 4:
        return (
          <StepStatutFoncier
            values={values}
            errors={errors}
            setValue={setValue}
            setDocuments={setDocuments}
            setEngagement={setEngagement}
          />
        );
      default:
        return null;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLast) submit();
    else next();
  };

  return (
    <main className="min-h-full bg-secondary px-4 py-8 text-primary-strong sm:py-10">
      <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <header className="space-y-2">
            <h1 className="text-2xl font-semibold text-balance sm:text-3xl">
              Mettre mon terrain en vente
            </h1>
            <p className="max-w-prose text-sm text-gray-600">
              Cinq étapes. Un administrateur vérifie le dossier avant la descente du
              géomètre.
            </p>
          </header>

          <div className="rounded-2xl border border-primary/20 bg-bg p-5 shadow-sm sm:p-8">
            {status === 'success' ? (
              <div className="space-y-5">
                <Alert tone="success" title="Dossier envoyé">
                  Un administrateur va vérifier vos informations. Vous serez contacté
                  pour la suite.
                </Alert>
                <Link to="/dossiers" className={SECONDARY_LINK}>
                  Voir mes dossiers
                </Link>
              </div>
            ) : (
              <form noValidate onSubmit={handleSubmit} className="space-y-6">
                <StepIndicator steps={STEPS} current={step} />

                <div key={step} data-dir={direction} className="step-motion">
                  <StepShell
                    title={STEPS[step]}
                    intent={STEP_INTENTS[step]}
                    headingRef={headingRef}
                  >
                    {renderStep()}
                  </StepShell>
                </div>

                {status === 'error' && (
                  <Alert tone="danger" title="Envoi impossible">
                    {submitError}
                  </Alert>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-primary/10 pt-5 sm:flex-row sm:justify-between">
                  <Button variant="outline" onClick={prev} disabled={step === 0}>
                    Précédent
                  </Button>
                  <Button type="submit" loading={status === 'loading'}>
                    {isLast
                      ? status === 'loading'
                        ? 'Envoi…'
                        : 'Envoyer mon dossier'
                      : 'Suivant'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>

        <aside className="hidden space-y-4 lg:sticky lg:top-8 lg:block">
          <section className="rounded-xl border border-primary/15 bg-bg p-5">
            <h2 className="text-sm font-semibold text-primary-strong">
              Pièces à prévoir
            </h2>
            <ul className="mt-3 space-y-2.5">
              {PIECES_VENTE.map((piece) => (
                <li key={piece.name} className="flex gap-2 text-sm">
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                      piece.required ? 'bg-primary' : 'bg-primary/30'
                    }`}
                  />
                  <span className="text-gray-700">
                    {piece.label}
                    {piece.required ? (
                      <span className="ml-1 text-xs font-medium text-primary-strong">
                        obligatoire
                      </span>
                    ) : (
                      <span className="ml-1 text-xs text-gray-500">facultatif</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-primary/15 bg-bg p-5">
            <h2 className="text-sm font-semibold text-primary-strong">Le parcours</h2>
            <ol className="mt-3 space-y-3">
              {PARCOURS.map((item, index) => (
                <li key={item.title} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary-strong"
                  >
                    {index + 1}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-primary-strong">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-600">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}
