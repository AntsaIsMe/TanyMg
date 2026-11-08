import FormField from '../auth/FormField';

export default function StepPrixSurface({ values, errors, setValue }) {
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
    </div>
  );
}
