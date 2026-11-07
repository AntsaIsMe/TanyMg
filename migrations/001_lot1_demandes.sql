-- Lot 1 : demandes de visite ou d'achat, disponibilites, rendez-vous,
-- notifications et historique des transactions.
--
-- Migration transactionnelle et idempotente. A appliquer sur une base
-- existante avec `npm run migrate:demandes` (ou psql -f).
--
-- Aucune donnee existante n'est supprimee.

BEGIN;

-- A1. btree_gist permet l'exclusion GiST sur les egalites d'identifiants.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- A2. Enums.
DO $$
BEGIN
    CREATE TYPE type_demande_enum AS ENUM ('visite', 'achat');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    CREATE TYPE statut_rdv_enum AS ENUM ('planifie', 'effectue', 'annule', 'absent');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    CREATE TYPE canal_notification_enum AS ENUM ('app', 'sms', 'whatsapp');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

-- A3. Statuts d'une demande.
CREATE TABLE IF NOT EXISTS statut_demande (
    code_statut_demande    VARCHAR(20) PRIMARY KEY,
    libelle_statut_demande VARCHAR(50) NOT NULL,
    couleur_statut_demande VARCHAR(7)  NOT NULL
);

INSERT INTO statut_demande (code_statut_demande, libelle_statut_demande, couleur_statut_demande) VALUES
    ('en_attente_vendeur', 'En attente du vendeur', '#b45309'),
    ('contre_proposition', 'Contre-proposition',     '#e8a317'),
    ('creneau_confirme',   'Creneau confirme',       '#2e9e5b'),
    ('a_planifier_admin',  'A planifier',            '#2563eb'),
    ('realisee',           'Realisee',               '#179d75'),
    ('refusee',            'Refusee',                '#c0392b'),
    ('annulee',            'Annulee',                '#4b5563'),
    ('expiree',            'Expiree',                '#6b7280')
ON CONFLICT (code_statut_demande) DO NOTHING;

-- Sequence et fonction de generation du code public DEM-AAAA-NNNN.
CREATE SEQUENCE IF NOT EXISTS demande_code_seq START 1;

CREATE OR REPLACE FUNCTION generer_code_demande()
RETURNS TEXT
LANGUAGE SQL
VOLATILE
AS $$
    SELECT 'DEM-'
           || to_char(now() AT TIME ZONE 'Indian/Antananarivo', 'YYYY')
           || '-'
           || lpad(nextval('demande_code_seq')::text, 4, '0');
$$;

-- A4. Demande.
CREATE TABLE IF NOT EXISTS demande (
    numero_demande        SERIAL PRIMARY KEY,
    code_demande          VARCHAR(20) NOT NULL UNIQUE DEFAULT generer_code_demande(),
    type_demande          type_demande_enum NOT NULL,
    numero_parcelle       VARCHAR(30) NOT NULL REFERENCES parcelle(numero_parcelle),
    numero_acheteur       UUID NOT NULL REFERENCES compte(numero_compte),
    numero_vendeur        UUID NOT NULL REFERENCES compte(numero_compte),
    numero_admin          UUID REFERENCES compte(numero_compte),
    code_statut_demande   VARCHAR(20) NOT NULL DEFAULT 'en_attente_vendeur'
                          REFERENCES statut_demande(code_statut_demande),
    message_demande       TEXT,
    expire_at_demande     TIMESTAMPTZ NOT NULL,
    created_at_demande    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_demande    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT demande_acheteur_vendeur_different
        CHECK (numero_acheteur <> numero_vendeur)
);

CREATE UNIQUE INDEX IF NOT EXISTS demande_active_unique
    ON demande (numero_acheteur, numero_parcelle, type_demande)
    WHERE code_statut_demande IN (
        'en_attente_vendeur',
        'contre_proposition',
        'creneau_confirme',
        'a_planifier_admin'
    );

CREATE INDEX IF NOT EXISTS idx_demande_vendeur_statut
    ON demande (numero_vendeur, code_statut_demande);
CREATE INDEX IF NOT EXISTS idx_demande_acheteur
    ON demande (numero_acheteur);
CREATE INDEX IF NOT EXISTS idx_demande_parcelle
    ON demande (numero_parcelle);
CREATE INDEX IF NOT EXISTS idx_demande_admin
    ON demande (numero_admin)
    WHERE numero_admin IS NOT NULL;

CREATE OR REPLACE FUNCTION demande_avant_ecriture()
RETURNS TRIGGER
AS $$
BEGIN
    NEW.updated_at_demande := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_demande_avant_ecriture ON demande;
CREATE TRIGGER trg_demande_avant_ecriture
BEFORE UPDATE ON demande
FOR EACH ROW EXECUTE FUNCTION demande_avant_ecriture();

-- A5. Disponibilites proposees par l'acheteur ou le vendeur.
CREATE TABLE IF NOT EXISTS disponibilite (
    numero_disponibilite SERIAL PRIMARY KEY,
    numero_demande       INTEGER NOT NULL REFERENCES demande(numero_demande) ON DELETE CASCADE,
    numero_compte        UUID NOT NULL REFERENCES compte(numero_compte),
    debut_disponibilite  TIMESTAMPTZ NOT NULL,
    fin_disponibilite    TIMESTAMPTZ NOT NULL,
    journee_entiere      BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT disponibilite_fin_apres_debut
        CHECK (fin_disponibilite > debut_disponibilite),
    CONSTRAINT disponibilite_sans_chevauchement
        EXCLUDE USING gist (
            numero_demande WITH =,
            numero_compte WITH =,
            tstzrange(debut_disponibilite, fin_disponibilite, '[)') WITH &&
        )
);

CREATE INDEX IF NOT EXISTS idx_disponibilite_demande
    ON disponibilite (numero_demande);

-- A6. Rendez-vous, unique par demande.
CREATE TABLE IF NOT EXISTS rendez_vous (
    numero_rdv        SERIAL PRIMARY KEY,
    numero_demande    INTEGER NOT NULL UNIQUE REFERENCES demande(numero_demande) ON DELETE CASCADE,
    debut_rdv         TIMESTAMPTZ NOT NULL,
    fin_rdv           TIMESTAMPTZ NOT NULL,
    journee_entiere   BOOLEAN NOT NULL DEFAULT FALSE,
    point_rdv         TEXT,
    statut_rdv        statut_rdv_enum NOT NULL DEFAULT 'planifie',
    created_at_rdv    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_rdv    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT rendez_vous_fin_apres_debut
        CHECK (fin_rdv > debut_rdv)
);

CREATE OR REPLACE FUNCTION rendez_vous_avant_ecriture()
RETURNS TRIGGER
AS $$
BEGIN
    NEW.updated_at_rdv := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_rendez_vous_avant_ecriture ON rendez_vous;
CREATE TRIGGER trg_rendez_vous_avant_ecriture
BEFORE UPDATE ON rendez_vous
FOR EACH ROW EXECUTE FUNCTION rendez_vous_avant_ecriture();

-- A7. Notifications applicatives.
CREATE TABLE IF NOT EXISTS notification (
    numero_notification   SERIAL PRIMARY KEY,
    numero_compte         UUID NOT NULL REFERENCES compte(numero_compte),
    numero_demande        INTEGER REFERENCES demande(numero_demande) ON DELETE SET NULL,
    canal_notification    canal_notification_enum NOT NULL DEFAULT 'app',
    type_notification     VARCHAR(30) NOT NULL,
    message_notification  TEXT NOT NULL,
    envoye_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    lu_at                 TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notification_non_lues
    ON notification (numero_compte)
    WHERE lu_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_notification_compte_date
    ON notification (numero_compte, envoye_at DESC);

-- A8. Historique des proprietaires.
CREATE SEQUENCE IF NOT EXISTS transaction_code_seq START 1;

CREATE OR REPLACE FUNCTION generer_code_transaction()
RETURNS TEXT
LANGUAGE SQL
VOLATILE
AS $$
    SELECT 'TRX-'
           || to_char(now() AT TIME ZONE 'Indian/Antananarivo', 'YYYY')
           || '-'
           || lpad(nextval('transaction_code_seq')::text, 4, '0');
$$;

CREATE TABLE IF NOT EXISTS transaction (
    numero_transaction  SERIAL PRIMARY KEY,
    code_transaction    VARCHAR(20) NOT NULL UNIQUE DEFAULT generer_code_transaction(),
    numero_parcelle     VARCHAR(30) NOT NULL REFERENCES parcelle(numero_parcelle),
    numero_vendeur      UUID NOT NULL REFERENCES compte(numero_compte),
    numero_acheteur     UUID NOT NULL REFERENCES compte(numero_compte),
    numero_demande      INTEGER REFERENCES demande(numero_demande) ON DELETE SET NULL,
    prix_convenu        NUMERIC(16,2) CHECK (prix_convenu >= 0),
    date_transaction    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transaction_parcelle
    ON transaction (numero_parcelle);
CREATE INDEX IF NOT EXISTS idx_transaction_demande
    ON transaction (numero_demande)
    WHERE numero_demande IS NOT NULL;

-- A9. Modifications de l'existant, sans suppression de donnee.
INSERT INTO statut (code_statut, libelle_statut, couleur_statut) VALUES
    ('indisponible', 'Indisponible', '#6b7280')
ON CONFLICT (code_statut) DO NOTHING;

INSERT INTO statut_vente (code_statut_vente, libelle_statut_vente, couleur_statut_vente) VALUES
    ('conclue', 'Conclue', '#4b5563')
ON CONFLICT (code_statut_vente) DO NOTHING;

ALTER TABLE vente DROP CONSTRAINT IF EXISTS vente_numero_parcelle_key;

CREATE UNIQUE INDEX IF NOT EXISTS vente_numero_parcelle_active_unique
    ON vente (numero_parcelle)
    WHERE code_statut_vente <> 'conclue';

COMMIT;
