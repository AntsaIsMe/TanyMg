import { useVenteForm } from '../hooks/useVenteForm';
import StepIndicator from '../components/vente/StepIndicator';
import StepIdentite from '../components/vente/StepIdentite';
import StepTerrain from '../components/vente/StepTerrain';
import StepPieces from '../components/vente/StepPieces';
import Alert from '../components/vente/Alert';
import Button from '../components/vente/Button';

const STEPS = ['Identité', 'Terrain', 'Pièces'];

export default function SellPage() {
  const {
    values,
    errors,
    step,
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

  const stepComponents = [
    <StepIdentite key="identite" values={values} errors={errors} setValue={setValue} />,
    <StepTerrain key="terrain" values={values} errors={errors} setValue={setValue} />,
    <StepPieces
      key="pieces"
      values={values}
      errors={errors}
      setValue={setValue}
      setDocuments={setDocuments}
      setEngagement={setEngagement}
    />,
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLast) submit();
    else next();
  };

  return (
    <main className="min-h-screen bg-secondary px-4 py-8 text-primary-strong">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-2xl border border-primary bg-bg p-5 sm:p-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold">Mettre mon terrain en vente</h1>
          <p className="text-sm">
            Ces informations permettent à l'administrateur de vérifier votre dossier avant la descente du géomètre.
          </p>
        </header>

        {status === 'success' ? (
          <Alert tone="success" title="Dossier envoyé">
            Un administrateur va vérifier vos informations. Vous serez contacté pour la suite.
          </Alert>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="space-y-6">
            <StepIndicator steps={STEPS} current={step} />

            {stepComponents[step]}

            {status === 'error' && (
              <Alert tone="danger" title="Envoi impossible">{submitError}</Alert>
            )}

            <div className="flex justify-between gap-3">
              <Button variant="outline" onClick={prev} disabled={step === 0}>
                Précédent
              </Button>
              <Button type="submit" disabled={status === 'loading'}>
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
    </main>
  );
}
