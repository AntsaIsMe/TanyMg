import FormField from '../auth/FormField';

export default function StepPrixSurface({ values, errors, setValue }) {
  const prix = Number(values.prix);
  const surface = Number(values.surfaceDeclaree);
  const hasPrix = Number.isFinite(prix) && prix > 0;
  const hasSurface = Number.isFinite(surface) && surface > 0;
  const prixM2 = hasPrix && hasSurface ? prix / surface : null;
  const nombre = new Intl.NumberFormat('fr-MG', { maximumFractionDigits: 0 });

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="prix"
          name="prix"
          label="Prix souhaité (Ar)"
          required
          type="number"
          min="0"
          error={errors.prix}
          value={values.prix}
          onChange={(e) => setValue('prix', e.target.value)}
        />
        <FormField
          id="surfaceDeclaree"
          name="surfaceDeclaree"
          label="Surface déclarée (m²)"
          hint="Facultatif, le géomètre mesure la surface réelle"
          error={errors.surfaceDeclaree}
          value={values.surfaceDeclaree}
          onChange={(e) => setValue('surfaceDeclaree', e.target.value)}
        />
      </div>

      {hasPrix && (
        <dl
          aria-live="polite"
          className="rise-in flex flex-wrap gap-x-8 gap-y-3 rounded-lg border border-primary/15 bg-secondary p-4"
        >
          <div className="space-y-0.5">
            <dt className="text-xs text-gray-600">Prix demandé</dt>
            <dd className="font-semibold text-primary-strong">
              {nombre.format(prix)} Ar
            </dd>
          </div>
          {hasSurface && (
            <div className="space-y-0.5">
              <dt className="text-xs text-gray-600">Surface déclarée</dt>
              <dd className="font-semibold text-primary-strong">
                {nombre.format(surface)} m²
              </dd>
            </div>
          )}
          {prixM2 !== null && (
            <div className="space-y-0.5">
              <dt className="text-xs text-gray-600">Prix au m²</dt>
              <dd className="font-semibold text-primary-strong">
                {nombre.format(Math.round(prixM2))} Ar
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
