import FileField from '../auth/FileField';
import CheckboxField from './CheckboxField';
import RiverainsList from './RiverainsList';
import { PIECES_VENTE, ENGAGEMENTS } from '../../constants/vente';

export default function StepPieces({ values, errors, setValue, setDocuments, setEngagement }) {
  const toggleEngagement = (name) => (checked) =>
    setEngagement(name, checked);

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <FileField
          id="terrainFile"
          label="Document terrain (plan, croquis ou photo)"
          required
          hint="Plan ou photo du terrain à vendre"
          file={values.terrainFile}
          error={errors.terrainFile}
          onChange={(file) => setValue('terrainFile', file)}
        />

        {PIECES_VENTE.map(({ name, label }) => (
          <FileField
            key={name}
            id={name}
            label={label}
            required
            hint="Photo ou PDF"
            file={values.documents?.[name] ?? null}
            error={errors[name]}
            onChange={(file) => setDocuments(name, file)}
          />
        ))}
      </div>

      <RiverainsList
        riverains={values.riverains ?? []}
        onChange={(list) => setValue('riverains', list)}
      />

      <fieldset className="space-y-3 rounded-lg border border-primary bg-secondary p-4">
        <legend className="px-1 text-sm font-medium text-primary-strong">Engagements</legend>
        {ENGAGEMENTS.map(({ name, label }) => (
          <CheckboxField
            key={name}
            id={`engagement-${name}`}
            label={label}
            checked={values.engagements[name]}
            onChange={toggleEngagement(name)}
          />
        ))}
        {errors.engagements && <p className="text-sm text-danger">{errors.engagements}</p>}
      </fieldset>
    </div>
  );
}
