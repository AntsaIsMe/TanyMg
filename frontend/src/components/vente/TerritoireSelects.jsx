import { useCallback } from 'react';
import FormField from '../auth/FormField';
import Select from './Select';
import { useTerritoire } from '../../hooks/useTerritoire';

// Région → Commune → Fokontany (pas de niveau district côté backend).
const LEVELS = [
  { name: 'regionId', label: 'Région', list: 'regions' },
  { name: 'communeId', label: 'Commune', list: 'communes' },
  { name: 'fokontanyId', label: 'Fokontany', list: 'fokontany' },
];

export default function TerritoireSelects({ values, errors, setValue }) {
  const { regions, communes, fokontany } = useTerritoire({
    regionCode: values.regionId,
    communeCode: values.communeId,
  });

  // Changer un niveau remet à zéro les niveaux inférieurs.
  const handleChange = useCallback(
    (index) => (e) => {
      setValue(LEVELS[index].name, e.target.value);
      LEVELS.slice(index + 1).forEach((l) => setValue(l.name, ''));
    },
    [setValue]
  );

  // Rappel de la sélection en clair : le code seul ne dit rien au vendeur.
  const selectedNames = LEVELS.map((level, index) => {
    const list =
      index === 0 ? regions : index === 1 ? communes : fokontany;
    return (list?.data ?? []).find(
      (option) => String(option.code) === String(values[level.name])
    )?.name;
  }).filter(Boolean);

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        {LEVELS.map((level, i) => {
          const parentMissing = i > 0 && !values[LEVELS[i - 1].name];
          const options =
            (level.list === 'regions'
              ? regions
              : level.list === 'communes'
                ? communes
                : fokontany)?.data ?? [];
          return (
            <FormField
              key={level.name}
              id={level.name}
              name={level.name}
              label={level.label}
              required
              error={errors[level.name]}
            >
              <Select
                id={level.name}
                value={values[level.name] || ''}
                disabled={parentMissing}
                invalid={!!errors[level.name]}
                onChange={handleChange(i)}
              >
                <option value="">Choisir…</option>
                {options.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.name}
                  </option>
                ))}
              </Select>
            </FormField>
          );
        })}
      </div>

      {selectedNames.length > 0 && (
        <p className="rise-in text-sm text-gray-600">
          {selectedNames.join(' › ')}
        </p>
      )}
    </div>
  );
}
