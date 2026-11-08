import FileField from '../auth/FileField';
import { PIECES_VENTE } from '../../constants/vente';

export default function StepPieces({ values, errors, setDocuments }) {
  return (
    <div className="space-y-5">
      <div className="space-y-4">
        {PIECES_VENTE.map(({ name, label, required }) => (
          <FileField
            key={name}
            id={name}
            label={label}
            required={required}
            hint={required ? 'Photo ou PDF' : 'Facultatif, photo ou PDF'}
            file={values.documents?.[name] ?? null}
            error={errors[name]}
            onChange={(file) => setDocuments(name, file)}
          />
        ))}
      </div>
    </div>
  );
}
