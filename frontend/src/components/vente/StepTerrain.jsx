import FormField from '../auth/FormField';
import TerritoireSelects from './TerritoireSelects';

export default function StepTerrain({ values, errors, setValue }) {
  return (
    <div className="space-y-4">
      <TerritoireSelects values={values} errors={errors} setValue={setValue} />

      <FormField
        id="lieuDit"
        name="lieuDit"
        label="Lieu-dit"
        hint="Facultatif"
        error={errors.lieuDit}
        value={values.lieuDit}
        onChange={(e) => setValue('lieuDit', e.target.value)}
      />

    </div>
  );
}
