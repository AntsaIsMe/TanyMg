import {
  DemandeTimeError,
  addDays,
  addMinutes,
  daysBetween,
  parseDate,
  parseTime,
  toInstant,
  todayInAntananarivo,
} from "./demandeTime.js";

const MAX_LIGNES = 20;
const MAX_PERIODE_JOURS = 14;

export class DisponibiliteError extends Error {
  constructor(message) {
    super(message);
    this.name = "DisponibiliteError";
    this.status = 400;
  }
}

function defaultDuration() {
  const value = Number(process.env.DUREE_RDV_MINUTES || 60);
  return Number.isFinite(value) && value > 0 ? value : 60;
}

function readEntry(entry, index) {
  if (!entry || typeof entry !== "object") {
    throw new DisponibiliteError(`La disponibilite ${index + 1} est invalide.`);
  }

  const date = parseDate(entry.date, `La date de la disponibilite ${index + 1}`);
  const dateFin =
    entry.date_fin === undefined || entry.date_fin === null || entry.date_fin === ""
      ? null
      : parseDate(entry.date_fin, `La date de fin de la disponibilite ${index + 1}`);

  if (dateFin && daysBetween(date, dateFin) < 0) {
    throw new DisponibiliteError(
      `La date de fin de la disponibilite ${index + 1} doit suivre sa date de debut.`
    );
  }
  if (dateFin && daysBetween(date, dateFin) >= MAX_PERIODE_JOURS) {
    throw new DisponibiliteError(
      `Une periode de disponibilite ne peut pas depasser ${MAX_PERIODE_JOURS} jours.`
    );
  }

  const hasStart =
    entry.heure_debut !== undefined &&
    entry.heure_debut !== null &&
    String(entry.heure_debut).trim() !== "";
  const hasEnd =
    entry.heure_fin !== undefined &&
    entry.heure_fin !== null &&
    String(entry.heure_fin).trim() !== "";

  if (hasEnd && !hasStart) {
    throw new DisponibiliteError(
      `La disponibilite ${index + 1} doit avoir une heure de debut.`
    );
  }

  return {
    date,
    dateFin,
    heureDebut: hasStart
      ? parseTime(entry.heure_debut, `L'heure de debut de la disponibilite ${index + 1}`)
      : null,
    heureFin: hasEnd
      ? parseTime(entry.heure_fin, `L'heure de fin de la disponibilite ${index + 1}`)
      : null,
  };
}

function linesForEntry(entry, now) {
  const lastDate = entry.dateFin || entry.date;
  const totalDays = daysBetween(entry.date, lastDate) + 1;
  const lines = [];

  for (let index = 0; index < totalDays; index += 1) {
    const date = addDays(entry.date, index);
    let debut;
    let fin;
    let journeeEntiere = false;

    if (!entry.heureDebut) {
      journeeEntiere = true;
      debut = toInstant(date, "00:00:00");
      fin = toInstant(date, "23:59:00");
    } else {
      debut = toInstant(date, entry.heureDebut);
      fin = entry.heureFin
        ? toInstant(date, entry.heureFin)
        : addMinutes(debut, defaultDuration());
    }

    if (journeeEntiere) {
      if (date < todayInAntananarivo(now)) {
        throw new DisponibiliteError("Une disponibilite ne peut pas etre dans le passe.");
      }
    } else if (debut.getTime() <= now.getTime()) {
      throw new DisponibiliteError("Une disponibilite ne peut pas etre dans le passe.");
    }

    if (fin.getTime() <= debut.getTime()) {
      throw new DisponibiliteError(
        "L'heure de fin d'une disponibilite doit suivre son heure de debut."
      );
    }

    lines.push({ debut, fin, journee_entiere: journeeEntiere });
  }

  return lines;
}

function assertNoOverlap(lines) {
  const sorted = [...lines].sort((a, b) => a.debut - b.debut);
  for (let index = 1; index < sorted.length; index += 1) {
    if (sorted[index].debut < sorted[index - 1].fin) {
      throw new DisponibiliteError(
        "Deux disponibilites d'un meme auteur ne peuvent pas se chevaucher."
      );
    }
  }
}

/**
 * Transforme les disponibilites envoyees par le client en lignes exploitables.
 * `existingCount` compte les lignes deja enregistrees pour le meme auteur.
 */
export function normalizeDisponibilites(input, { existingCount = 0, now = new Date() } = {}) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new DisponibiliteError("Au moins une disponibilite est requise.");
  }

  const entries = input.map((entry, index) => readEntry(entry, index));
  const lines = entries.flatMap((entry) => linesForEntry(entry, now));

  if (lines.length + existingCount > MAX_LIGNES) {
    throw new DisponibiliteError(
      `Un auteur ne peut pas proposer plus de ${MAX_LIGNES} creneaux par demande.`
    );
  }

  assertNoOverlap(lines);
  return lines;
}

export async function insertDisponibilites(client, numeroDemande, numeroCompte, lines) {
  for (const line of lines) {
    await client.query(
      `INSERT INTO disponibilite (
         numero_demande, numero_compte, debut_disponibilite, fin_disponibilite, journee_entiere
       ) VALUES ($1, $2, $3, $4, $5)`,
      [numeroDemande, numeroCompte, line.debut, line.fin, line.journee_entiere]
    );
  }
}

export async function countDisponibilites(client, numeroDemande, numeroCompte) {
  const result = await client.query(
    `SELECT COUNT(*)::int AS total
       FROM disponibilite
      WHERE numero_demande = $1 AND numero_compte = $2`,
    [numeroDemande, numeroCompte]
  );
  return result.rows[0].total;
}

export { MAX_LIGNES, MAX_PERIODE_JOURS };
