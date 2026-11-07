import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { INPUT_BASE } from '../auth/formStyles';
import { SECONDARY_BUTTON } from '../../pages/profile/profileStyles';
import {
  addDays,
  daysBetweenDates,
  formatDateLong,
  formatDateShort,
  formatDisponibiliteEntry,
  parseLocalDateTime,
  todayInMadagascar,
} from '../../utils/demandeDates';

const MAX_LIGNES = 20;
const MAX_PERIODE_JOURS = 13;
const DEFAULT_DUREE_MINUTES = 60;

const MODES = [
  { value: 'journee', label: 'Journée entière' },
  { value: 'heure', label: 'Heure précise' },
  { value: 'plage', label: 'Plage horaire' },
];

function entryLineCount(entry) {
  if (!entry.date_fin) return 1;
  return daysBetweenDates(entry.date, entry.date_fin) + 1;
}

function entryIntervals(entry) {
  const lastDate = entry.date_fin || entry.date;
  const days = Math.max(0, daysBetweenDates(entry.date, lastDate));
  const intervals = [];

  for (let index = 0; index <= days; index += 1) {
    const date = addDays(entry.date, index);
    let debut;
    let fin;

    if (!entry.heure_debut) {
      debut = parseLocalDateTime(`${date}T00:00`);
      fin = parseLocalDateTime(`${date}T23:59`);
    } else {
      debut = parseLocalDateTime(`${date}T${entry.heure_debut}`);
      fin = entry.heure_fin
        ? parseLocalDateTime(`${date}T${entry.heure_fin}`)
        : new Date(debut.getTime() + DEFAULT_DUREE_MINUTES * 60_000);
    }

    if (debut && fin) {
      intervals.push({ debut: debut.getTime(), fin: fin.getTime() });
    }
  }

  return intervals;
}

function hasOverlap(entries) {
  const intervals = entries
    .flatMap(entryIntervals)
    .sort((a, b) => a.debut - b.debut);

  for (let index = 1; index < intervals.length; index += 1) {
    if (intervals[index].debut < intervals[index - 1].fin) return true;
  }
  return false;
}

function readEntryDraft({ mode, date, dateFin, multiDay, heureDebut, heureFin }) {
  const entry = { date };

  if (multiDay) entry.date_fin = dateFin;
  if (mode !== 'journee') entry.heure_debut = heureDebut;
  if (mode === 'plage') entry.heure_fin = heureFin;

  return entry;
}

export default function DisponibilitePicker({
  value,
  onChange,
  disabled = false,
  error = '',
}) {
  const [mode, setMode] = useState('journee');
  const [date, setDate] = useState(todayInMadagascar());
  const [dateFin, setDateFin] = useState('');
  const [multiDay, setMultiDay] = useState(false);
  const [heureDebut, setHeureDebut] = useState('');
  const [heureFin, setHeureFin] = useState('');
  const [draftError, setDraftError] = useState('');

  const totalLines = value.reduce((total, entry) => total + entryLineCount(entry), 0);
  const canAdd = totalLines < MAX_LIGNES;

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setDraftError('');
    if (nextMode === 'journee') {
      setHeureDebut('');
      setHeureFin('');
    }
    if (nextMode === 'heure') {
      setHeureFin('');
    }
  };

  const handleMultiDayChange = (event) => {
    const checked = event.target.checked;
    setMultiDay(checked);
    if (!checked) setDateFin('');
    setDraftError('');
  };

  const handleAdd = () => {
    setDraftError('');

    if (!date) {
      setDraftError('Choisissez une date.');
      return;
    }

    const today = todayInMadagascar();
    if (date < today) {
      setDraftError('La date ne peut pas être dans le passé.');
      return;
    }

    if (multiDay) {
      if (!dateFin) {
        setDraftError('Choisissez la date de fin de la période.');
        return;
      }
      if (dateFin < date) {
        setDraftError('La date de fin doit suivre la date de début.');
        return;
      }
      if (daysBetweenDates(date, dateFin) > MAX_PERIODE_JOURS) {
        setDraftError('Une période ne peut pas dépasser 14 jours.');
        return;
      }
    }

    if (mode !== 'journee' && !heureDebut) {
      setDraftError('Choisissez une heure de début.');
      return;
    }

    if (mode === 'plage') {
      if (!heureFin) {
        setDraftError('Choisissez une heure de fin.');
        return;
      }
      if (heureFin <= heureDebut) {
        setDraftError("L'heure de fin doit suivre l'heure de début.");
        return;
      }
    }

    if (mode !== 'journee') {
      const debut = parseLocalDateTime(`${date}T${heureDebut}`);
      if (!debut || debut.getTime() <= Date.now()) {
        setDraftError('Le créneau ne peut pas être dans le passé.');
        return;
      }
    }

    const entry = readEntryDraft({
      mode,
      date,
      dateFin,
      multiDay,
      heureDebut,
      heureFin,
    });
    const next = [...value, entry];

    if (next.reduce((total, item) => total + entryLineCount(item), 0) > MAX_LIGNES) {
      setDraftError(`Vous ne pouvez pas dépasser ${MAX_LIGNES} créneaux.`);
      return;
    }

    if (hasOverlap(next)) {
      setDraftError('Ce créneau chevauche une disponibilité déjà ajoutée.');
      return;
    }

    onChange(next);
    // Le formulaire reste ouvert et se vide pour ajouter un autre créneau.
    setDate(todayInMadagascar());
    setDateFin('');
    setMultiDay(false);
    setHeureDebut('');
    setHeureFin('');
    setDraftError('');
  };

  const handleRemove = (index) => {
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="space-y-4">
      <fieldset disabled={disabled}>
        <legend className="text-sm font-semibold text-gray-900">
          Créneaux proposés
        </legend>
        <p className="mt-1 text-sm text-gray-600">
          Choisissez le type de créneau, puis indiquez la date et l’heure.
        </p>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Type de créneau">
          {MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={mode === item.value}
              onClick={() => handleModeChange(item.value)}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong ${
                mode === item.value
                  ? 'border-primary-strong bg-secondary text-primary-strong'
                  : 'border-primary/20 bg-white text-gray-700 hover:bg-secondary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={multiDay}
            onChange={handleMultiDayChange}
            className="h-4 w-4 accent-primary-strong"
          />
          Sur plusieurs jours
        </label>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-gray-900">Créneaux ajoutés</p>
          <span className="text-xs text-gray-500">
            {totalLines} / {MAX_LIGNES} créneaux
          </span>
        </div>

        {value.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-primary/25 bg-secondary/60 px-3 py-4 text-sm text-gray-600">
            Aucun créneau ajouté pour le moment.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {value.map((entry, index) => (
              <li
                key={`${entry.date}-${entry.heure_debut || 'jour'}-${index}`}
                className="flex items-start justify-between gap-3 rounded-lg border border-primary/15 bg-white px-3 py-2"
              >
                <span className="text-sm text-gray-800">
                  {formatDisponibiliteEntry(entry)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  disabled={disabled}
                  aria-label={`Retirer ${formatDisponibiliteEntry(entry)}`}
                  className="shrink-0 cursor-pointer rounded p-1.5 text-gray-500 transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Formulaire d’ajout d’un nouveau créneau, toujours visible. */}
        <fieldset disabled={disabled || !canAdd}>
          <legend className="text-sm font-semibold text-gray-900 mt-6">
            Ajouter un créneau
          </legend>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="dispo-date" className="mb-1.5 block text-sm font-medium text-gray-800">
                Date de début
              </label>
              <input
                id="dispo-date"
                type="date"
                value={date}
                min={todayInMadagascar()}
                onChange={(event) => setDate(event.target.value)}
                className={`${INPUT_BASE} border-primary/20`}
              />
            </div>

            {multiDay && (
              <div>
                <label htmlFor="dispo-date-fin" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Date de fin
                </label>
                <input
                  id="dispo-date-fin"
                  type="date"
                  value={dateFin}
                  min={date || todayInMadagascar()}
                  onChange={(event) => setDateFin(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>
            )}

            {mode !== 'journee' && (
              <div>
                <label htmlFor="dispo-heure-debut" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Heure de début
                </label>
                <input
                  id="dispo-heure-debut"
                  type="time"
                  value={heureDebut}
                  onChange={(event) => setHeureDebut(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>
            )}

            {mode === 'plage' && (
              <div>
                <label htmlFor="dispo-heure-fin" className="mb-1.5 block text-sm font-medium text-gray-800">
                  Heure de fin
                </label>
                <input
                  id="dispo-heure-fin"
                  type="time"
                  value={heureFin}
                  onChange={(event) => setHeureFin(event.target.value)}
                  className={`${INPUT_BASE} border-primary/20`}
                />
              </div>
            )}
          </div>

          {draftError && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {draftError}
            </p>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={disabled || !canAdd}
            className={`${SECONDARY_BUTTON} mt-3`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter
          </button>

          {!canAdd && (
            <p className="mt-2 text-xs text-gray-500">
              Limite de {MAX_LIGNES} créneaux atteinte.
            </p>
          )}
        </fieldset>

        {multiDay && date && dateFin && !disabled && (
          <p className="mt-2 text-xs text-gray-500">
            Période du {formatDateLong(date)} au {formatDateShort(dateFin)}.
          </p>
        )}
      </div>
    </div>
  );
}
