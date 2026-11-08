import FormField from '../auth/FormField';
import Select from './Select';
import { QUALITES } from '../../constants/vente';

export default function StepIdentite({ values, errors, setValue }) {
  return (
    <div className="space-y-4">
      <FormField
        id="cin"
        name="cin"
        label="N° CIN"
        required
        hint={values.cin ? `${values.cin.length} chiffres sur 12` : '12 chiffres, sans espace'}
        error={errors.cin}
        value={values.cin}
        onChange={(e) => setValue('cin', e.target.value.replace(/\D/g, '').slice(0, 12))}
      />

      <FormField
        id="qualite"
        name="qualite"
        label="Qualité"
        required
        error={errors.qualite}
      >
        <Select
          id="qualite"
          value={values.qualite || ''}
          invalid={!!errors.qualite}
          onChange={(e) => setValue('qualite', e.target.value)}
        >
          <option value="">Choisir…</option>
          {QUALITES.map((q) => (
            <option key={q.value} value={q.value}>
              {q.label}
            </option>
          ))}
        </Select>
      </FormField>
    </div>
  );
}
