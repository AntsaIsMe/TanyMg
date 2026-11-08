import FormField from '../auth/FormField';
import YesNoField from './YesNoField';

export default function StepPrixSurfaceLitige({ values, errors, setValue }) {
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
      <YesNoField
        name="litige"
        label="Litige, hypothèque, servitude ou indivision ?"
        value={values.litige}
        onChange={setValue}
        error={errors.litige}
      />
    </div>
  );
}
