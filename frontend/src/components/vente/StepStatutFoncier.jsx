import FormField from '../auth/FormField';
import FileField from '../auth/FileField';
import CheckboxField from './CheckboxField';
import Select from './Select';
import { STATUT_FONCIER, ENGAGEMENTS } from '../../constants/vente';

export default function StepStatutFoncier({ values, errors, setValue, setDocuments, setEngagement }) {
  const handleDuplicataChange = (checked) => {
    setValue('duplicataTitre', checked);
  };

  const toggleEngagement = (name) => (checked) =>
    setEngagement(name, checked);

  return (
    <div className="space-y-5">
      <FormField
        id="statutFoncier"
        name="statutFoncier"
        label="Statut foncier"
        required
        error={errors.statutFoncier}
      >
        <Select
          id="statutFoncier"
          value={values.statutFoncier || ''}
          invalid={!!errors.statutFoncier}
          onChange={(e) => setValue('statutFoncier', e.target.value)}
        >
          <option value="">Choisir…</option>
          {STATUT_FONCIER.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </FormField>

      <CheckboxField
        id="duplicataTitre"
        label="C'est un duplicata du titre foncier"
        checked={values.duplicataTitre}
        onChange={handleDuplicataChange}
        aria-controls="duplicata-piece"
        aria-expanded={values.duplicataTitre}
      />

      {values.duplicataTitre && (
        <div id="duplicata-piece" className="rise-in">
          <FileField
            id="copieCertificatFoncier"
            label="Copie du certificat foncier"
            required
            hint="Photo ou PDF"
            file={values.documents.copieCertificatFoncier}
            error={errors.copieCertificatFoncier}
            onChange={(file) => setDocuments('copieCertificatFoncier', file)}
          />
        </div>
      )}

      <fieldset className="space-y-3 rounded-lg border border-primary/15 bg-secondary p-4">
        <legend className="px-1 text-sm font-medium text-primary-strong">
          Engagements
        </legend>
        <p className="text-xs text-gray-600">Les trois engagements sont obligatoires.</p>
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
