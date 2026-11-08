import FileField from '../auth/FileField';
import { PIECES_VENTE } from '../../constants/vente';

export default function StepPieces({ values, errors, setDocuments }) {
  const added = PIECES_VENTE.filter(({ name }) => values.documents?.[name]).length;

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-600" aria-live="polite">
        <span className="font-semibold text-primary-strong">{added}</span> sur{' '}
        {PIECES_VENTE.length} pièces ajoutées
      </p>

      <div className="space-y-4">
        {PIECES_VENTE.map(({ name, label, required }) => (
          <FileField
            key={name}
            id={name}
            label={label}
            required={required}
            hint="Photo ou PDF"
            file={values.documents?.[name] ?? null}
            error={errors[name]}
            onChange={(file) => setDocuments(name, file)}
          />
        ))}
      </div>
    </div>
  );
}
