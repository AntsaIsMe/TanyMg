import { useVenteForm } from '../hooks/useVenteForm';
import StepIndicator from '../components/vente/StepIndicator';
import StepIdentite from '../components/vente/StepIdentite';
import StepTerrain from '../components/vente/StepTerrain';
import StepPrixSurfaceLitige from '../components/vente/StepPrixSurfaceLitige';
import StepPieces from '../components/vente/StepPieces';
import StepStatutFoncier from '../components/vente/StepStatutFoncier';
import Alert from '../components/vente/Alert';
import Button from '../components/vente/Button';

const STEPS = [
  'Identité',
  'Terrain',
  'Prix, Surface & Litige',
  'Pièces',
  'Statut foncier',
];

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

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <StepIdentite key="step-0" values={values} errors={errors} setValue={setValue} />
        );
      case 1:
        return (
          <StepTerrain key="step-1" values={values} errors={errors} setValue={setValue} />
        );
      case 2:
        return (
          <StepPrixSurfaceLitige
            key="step-2"
            values={values}
            errors={errors}
            setValue={setValue}
          />
        );
      case 3:
        return (
          <StepPieces
            key="step-3"
            values={values}
            errors={errors}
            setDocuments={setDocuments}
          />
        );
      case 4:
        return (
          <StepStatutFoncier
            key="step-4"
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
    <main className="min-h-screen bg-secondary px-4 py-8 text-primary-strong">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-2xl border border-primary bg-bg p-5 sm:p-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold">Mettre mon terrain en vente</h1>
        </header>

        {status === 'success' ? (
          <Alert tone="success" title="Dossier envoyé">
            Un administrateur va vérifier vos informations. Vous serez contacté pour la suite.
          </Alert>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="space-y-6">
            <StepIndicator steps={STEPS} current={step} />

            {renderStep()}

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
