import FormField from '../auth/FormField';
import Select from './Select';
import YesNoField from './YesNoField';
import TerritoireSelects from './TerritoireSelects';
import { STATUT_JURIDIQUE, METHODE_LEVE } from '../../constants/vente';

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

      <FormField
        id="statutJuridique"
        name="statutJuridique"
        label="Statut juridique"
        required
        error={errors.statutJuridique}
      >
        <Select
          id="statutJuridique"
          value={values.statutJuridique || ''}
          invalid={!!errors.statutJuridique}
          onChange={(e) => setValue('statutJuridique', e.target.value)}
        >
          <option value="">Choisir…</option>
          {STATUT_JURIDIQUE.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        id="methodeLeve"
        name="methodeLeve"
        label="Méthode de levé"
        required
        error={errors.methodeLeve}
      >
        <Select
          id="methodeLeve"
          value={values.methodeLeve || ''}
          invalid={!!errors.methodeLeve}
          onChange={(e) => setValue('methodeLeve', e.target.value)}
        >
          <option value="">Choisir…</option>
          {METHODE_LEVE.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        id="referenceTitre"
        name="referenceTitre"
        label="Référence du titre"
        hint="Facultatif"
        error={errors.referenceTitre}
        value={values.referenceTitre}
        onChange={(e) => setValue('referenceTitre', e.target.value)}
      />

      <FormField
        id="precisionCm"
        name="precisionCm"
        label="Précision du levé (cm)"
        type="number"
        min="0"
        error={errors.precisionCm}
        value={values.precisionCm}
        onChange={(e) => setValue('precisionCm', e.target.value)}
      />

      <FormField
        id="dateLeve"
        name="dateLeve"
        label="Date du levé"
        type="date"
        error={errors.dateLeve}
        value={values.dateLeve}
        onChange={(e) => setValue('dateLeve', e.target.value)}
      />

      <FormField
        id="referenceParcelle"
        name="referenceParcelle"
        label="Référence de parcelle"
        hint="Facultatif, ex: PARC-VENTE-001"
        error={errors.referenceParcelle}
        value={values.referenceParcelle}
        onChange={(e) => setValue('referenceParcelle', e.target.value)}
      />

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
