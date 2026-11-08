import {
  DANGER_BUTTON,
  SECONDARY_BUTTON,
} from '../../../pages/profile/profileStyles';

export default function VenteRefusForm({
  motif,
  onMotifChange,
  onSubmit,
  onCancel,
  loading,
}) {
  return (
    <div className="mt-4 space-y-3 rounded-lg border border-danger/30 bg-danger-soft p-3">
      <div>
        <label
          htmlFor="motif-refus"
          className="mb-1.5 block text-sm font-medium text-gray-900"
        >
          Motif du refus
        </label>
        <textarea
          id="motif-refus"
          value={motif}
          onChange={(event) => onMotifChange(event.target.value)}
          placeholder="Expliquez pourquoi le dossier est refusé."
          rows={3}
          className="w-full rounded-lg border border-danger/30 bg-white px-3 py-2 text-sm text-gray-900 focus:border-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
        />
        <p className="mt-1 text-xs text-gray-700">
          Le motif sera notifié au vendeur.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || !motif.trim()}
          className={DANGER_BUTTON}
        >
          {loading ? 'Enregistrement…' : 'Confirmer le refus'}
        </button>
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON}>
          Annuler
        </button>
      </div>
    </div>
  );
}
