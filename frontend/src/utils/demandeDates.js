const TIME_ZONE = 'Indian/Antananarivo';
const OFFSET = '+03:00';

const fullDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: TIME_ZONE,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: TIME_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
});

const dateTimeInputFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function toDate(value) {
  if (!value) return null;

  if (typeof value === 'string' && DATE_ONLY.test(value)) {
    return new Date(`${value}T12:00:00${OFFSET}`);
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateLong(value) {
  const date = toDate(value);
  return date ? fullDateFormatter.format(date) : '—';
}

export function formatDateShort(value) {
  const date = toDate(value);
  return date ? shortDateFormatter.format(date) : '—';
}

export function formatTime(value) {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : '—';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : '—';
}

export function todayInMadagascar() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function isToday(value) {
  const date = toDate(value);
  if (!date) return false;

  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

  return day === todayInMadagascar();
}

export function daysBetweenDates(start, end) {
  const startTime = new Date(`${start}T00:00:00Z`).getTime();
  const endTime = new Date(`${end}T00:00:00Z`).getTime();
  return Math.round((endTime - startTime) / 86_400_000);
}

export function addDays(date, days) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function parseLocalDateTime(value) {
  if (!value) return null;
  const normalized = value.length === 16 ? `${value}:00` : value;
  const date = new Date(`${normalized}${OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toLocalDateTimeInput(value) {
  const date = toDate(value);
  if (!date) return '';

  const parts = dateTimeInputFormatter
    .formatToParts(date)
    .filter((part) => part.type !== 'literal')
    .reduce((result, part) => ({ ...result, [part.type]: part.value }), {});

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function formatDisponibilite(disponibilite) {
  if (!disponibilite) return '—';

  const debut = toDate(disponibilite.debut_disponibilite);
  if (!debut) return '—';

  if (disponibilite.journee_entiere) {
    return `Le ${formatDateLong(debut)}, toute la journée`;
  }

  return `Le ${formatDateLong(debut)}, de ${formatTime(disponibilite.debut_disponibilite)} à ${formatTime(disponibilite.fin_disponibilite)}`;
}

export function formatDisponibiliteEntry(entry) {
  if (!entry) return '—';

  const debut = formatDateShort(entry.date);
  const fin = entry.date_fin ? formatDateShort(entry.date_fin) : null;
  const periode = fin ? `Du ${debut} au ${fin}` : `Le ${formatDateLong(entry.date)}`;

  if (!entry.heure_debut) return `${periode} · Journée entière`;
  if (!entry.heure_fin) return `${periode} · à partir de ${entry.heure_debut}`;
  return `${periode} · de ${entry.heure_debut} à ${entry.heure_fin}`;
}

export function formatRendezVous(rendezVous) {
  if (!rendezVous) return '—';

  const creneau = formatDisponibilite({
    debut_disponibilite: rendezVous.debut_rdv,
    fin_disponibilite: rendezVous.fin_rdv,
    journee_entiere: rendezVous.journee_entiere,
  });

  return rendezVous.point_rdv ? `${creneau} · ${rendezVous.point_rdv}` : creneau;
}
