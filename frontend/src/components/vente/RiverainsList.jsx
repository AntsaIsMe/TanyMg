import Input from '../auth/FormField';
import Button from './Button';

export default function RiverainsList({ riverains, onChange }) {
  const add = () =>
    onChange([...riverains, { id: crypto.randomUUID(), nom: '', telephone: '' }]);
  const remove = (id) => onChange(riverains.filter((r) => r.id !== id));
  const update = (id, field, value) =>
    onChange(
      riverains.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-primary-strong">
        Riverains <span className="font-normal text-primary">(facultatif, utile pour le bornage)</span>
      </legend>
      {riverains.map((r) => (
        <div key={r.id} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
          <Input
            id={`riverain-nom-${r.id}`}
            placeholder="Nom"
            value={r.nom}
            onChange={(e) => update(r.id, 'nom', e.target.value)}
          />
          <Input
            id={`riverain-tel-${r.id}`}
            type="tel"
            placeholder="Téléphone"
            value={r.telephone}
            onChange={(e) => update(r.id, 'telephone', e.target.value)}
          />
          <Button variant="outline" aria-label="Retirer ce riverain" onClick={() => remove(r.id)}>
            ✕
          </Button>
        </div>
      ))}
      <Button variant="outline" onClick={add}>
        Ajouter un riverain
      </Button>
    </fieldset>
  );
}
