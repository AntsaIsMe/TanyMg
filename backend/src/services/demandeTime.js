const TIME_ZONE = "Indian/Antananarivo";
const OFFSET = "+03:00";
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

export class DemandeTimeError extends Error {
  constructor(message) {
    super(message);
    this.name = "DemandeTimeError";
    this.status = 400;
  }
}

function validDateParts(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseDate(value, label = "La date") {
  if (typeof value !== "string") {
    throw new DemandeTimeError(`${label} doit etre au format AAAA-MM-JJ.`);
  }

  const match = DATE_PATTERN.exec(value.trim());
  if (!match) {
    throw new DemandeTimeError(`${label} doit etre au format AAAA-MM-JJ.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!validDateParts(year, month, day)) {
    throw new DemandeTimeError(`${label} n'existe pas dans le calendrier.`);
  }

  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function parseTime(value, label = "L'heure") {
  if (typeof value !== "string") {
    throw new DemandeTimeError(`${label} doit etre au format HH:MM.`);
  }

  const match = TIME_PATTERN.exec(value.trim());
  if (!match) {
    throw new DemandeTimeError(`${label} doit etre au format HH:MM.`);
  }

  return `${match[1]}:${match[2]}:${match[3] || "00"}`;
}

export function toInstant(date, time) {
  return new Date(`${date}T${time}${OFFSET}`);
}

const LOCAL_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?$/;

/**
 * Lit un instant ISO. Une valeur sans fuseau horaire est interpretee a
 * Madagascar (UTC+3), jamais dans le fuseau du serveur.
 */
export function parseInstant(value) {
  const text = String(value).trim();
  const normalized = LOCAL_INSTANT_PATTERN.test(text)
    ? `${text.replace(" ", "T")}${OFFSET}`
    : text;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60_000);
}

export function addDays(date, days) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function daysBetween(start, end) {
  const startTime = new Date(`${start}T00:00:00Z`).getTime();
  const endTime = new Date(`${end}T00:00:00Z`).getTime();
  return Math.round((endTime - startTime) / 86_400_000);
}

export function todayInAntananarivo(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function formatRdv(debut, fin, journeeEntiere = false) {
  if (!debut || !fin) return null;

  const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  });

  const start = new Date(debut);
  const end = new Date(fin);
  const day = dateFormatter.format(start);

  if (journeeEntiere) return `le ${day}, toute la journee`;
  return `le ${day} de ${timeFormatter.format(start)} a ${timeFormatter.format(end)}`;
}

export { TIME_ZONE };
