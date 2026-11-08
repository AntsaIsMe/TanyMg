-- Schema extracted from databaseMVP1.sql for PostgreSQL with PostGIS

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Cleanup old types and tables to ensure a clean state during init
DROP TABLE IF EXISTS notification CASCADE;
DROP TABLE IF EXISTS transaction CASCADE;
DROP TABLE IF EXISTS rendez_vous CASCADE;
DROP TABLE IF EXISTS disponibilite CASCADE;
DROP TABLE IF EXISTS demande CASCADE;
DROP TABLE IF EXISTS statut_demande CASCADE;
DROP TABLE IF EXISTS document_vente CASCADE;
DROP TABLE IF EXISTS vente_historique CASCADE;
DROP TABLE IF EXISTS vente CASCADE;
DROP TABLE IF EXISTS fournir CASCADE;
DROP TABLE IF EXISTS environnement CASCADE;
DROP TABLE IF EXISTS parcelle CASCADE;
DROP TABLE IF EXISTS statut CASCADE;
DROP TABLE IF EXISTS invitation_admin CASCADE;
DROP TABLE IF EXISTS compte CASCADE;
DROP TABLE IF EXISTS role CASCADE;
DROP TABLE IF EXISTS statut_vente CASCADE;

DROP TYPE IF EXISTS statut_juridique_enum CASCADE;
DROP TYPE IF EXISTS methode_leve_enum CASCADE;
DROP TYPE IF EXISTS qualite_vendeur_enum CASCADE;
DROP TYPE IF EXISTS statut_foncier_vente_enum CASCADE;
DROP TYPE IF EXISTS categorie_environnement_enum CASCADE;
DROP TYPE IF EXISTS type_environnement_enum CASCADE;
DROP TYPE IF EXISTS niveau_environnement_enum CASCADE;
DROP TYPE IF EXISTS type_document_vente_enum CASCADE;
DROP TYPE IF EXISTS type_demande_enum CASCADE;
DROP TYPE IF EXISTS statut_rdv_enum CASCADE;
DROP TYPE IF EXISTS canal_notification_enum CASCADE;
DROP TYPE IF EXISTS role_compte_enum CASCADE;

-- ROLES
CREATE TABLE role (
    code_role VARCHAR(20) PRIMARY KEY,
    libelle VARCHAR(50) UNIQUE NOT NULL
);

INSERT INTO role (code_role, libelle) VALUES
    ('ADMIN', 'Administrateur'),
    ('USER', 'Utilisateur'),
    ('GEOM', 'Géomètre');

-- ENUMS
CREATE TYPE statut_juridique_enum AS ENUM ('titre', 'certificat_foncier', 'non_titre');
CREATE TYPE methode_leve_enum AS ENUM ('gnss', 'digitalisation', 'plan_existant');
CREATE TYPE qualite_vendeur_enum AS ENUM ('proprietaire', 'heritier', 'mandataire', 'societe');
CREATE TYPE statut_foncier_vente_enum AS ENUM (
    'titre_immacule',
    'cadastre',
    'non_titre_certificat',
    'autre'
);
CREATE TYPE categorie_environnement_enum AS ENUM ('reseau', 'risque');
CREATE TYPE type_environnement_enum AS ENUM ('route', 'eau', 'electricite', 'inondation', 'erosion');
CREATE TYPE niveau_environnement_enum AS ENUM ('faible', 'moyen', 'eleve');
CREATE TYPE type_demande_enum AS ENUM ('visite', 'achat');
CREATE TYPE statut_rdv_enum AS ENUM ('planifie', 'effectue', 'annule', 'absent');
CREATE TYPE canal_notification_enum AS ENUM ('app', 'sms', 'whatsapp');

-- COMPTE
CREATE TABLE compte (
    numero_compte         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom_compte            VARCHAR(100) NOT NULL,
    telephone_compte      VARCHAR(20) NOT NULL
                          CONSTRAINT compte_telephone_format
                          CHECK (telephone_compte ~ '^0[0-9]{9}$'),
    password_compte       VARCHAR(255) NOT NULL,
    code_role             VARCHAR(20) NOT NULL REFERENCES role(code_role),
    cin_recto             TEXT,
    cin_verso             TEXT,
    cin_numero            VARCHAR(30),
    adresse               TEXT,
    verifie               BOOLEAN NOT NULL DEFAULT FALSE,
    created_at_compte     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_telephone_role UNIQUE (telephone_compte, code_role)
);

-- VALIDATION COMPTE
CREATE TABLE validation_compte (
    code_validation       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_compte         UUID NOT NULL REFERENCES compte(numero_compte) ON DELETE CASCADE,
    statut                VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                          CONSTRAINT check_statut_validation
                          CHECK (statut IN ('en_attente', 'valide', 'refuse')),
    commentaire           TEXT,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_compte_validation UNIQUE (numero_compte)
);

CREATE INDEX validation_compte_statut_idx ON validation_compte (statut);

-- INVITATION ADMIN
CREATE TABLE invitation_admin (
    id_invitation         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_admin              UUID NOT NULL REFERENCES compte(numero_compte) ON DELETE CASCADE,
    token_hash            CHAR(64) NOT NULL UNIQUE,
    expires_at_admin      TIMESTAMPTZ NOT NULL,
    used_at_admin         TIMESTAMPTZ,
    created_at_admin      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX invitation_admin_valid_idx
    ON invitation_admin (expires_at_admin)
    WHERE used_at_admin IS NULL;

-- STATUT
CREATE TABLE statut (
    code_statut           VARCHAR(20) PRIMARY KEY,
    libelle_statut        VARCHAR(50) NOT NULL,
    couleur_statut        VARCHAR(7)  NOT NULL
);

INSERT INTO statut (code_statut, libelle_statut, couleur_statut) VALUES
    ('disponible', 'Disponible', '#2e9e5b'),
    ('reserve',    'Reserve',    '#e8a317'),
    ('vendu',      'Vendu',      '#c0392b'),
    ('indisponible', 'Indisponible', '#6b7280');

-- PARCELLE
CREATE TABLE parcelle (
    numero_parcelle               VARCHAR(30) PRIMARY KEY,
    geom_parcelle                 geometry(MultiPolygon, 4326) NOT NULL,
    superficie_calculee_parcelle  NUMERIC(14,2),
    superficie_declaree_parcelle  NUMERIC(14,2),
    prix_parcelle                 NUMERIC(16,2) CHECK (prix_parcelle >= 0),
    statut_juridique_parcelle     statut_juridique_enum NOT NULL,
    reference_titre_parcelle      VARCHAR(100),
    methode_leve_parcelle         methode_leve_enum NOT NULL,
    precision_cm_parcelle         INTEGER CHECK (precision_cm_parcelle >= 0),
    date_leve_parcelle            DATE,
    litige_parcelle               BOOLEAN NOT NULL DEFAULT FALSE,
    score_securite_parcelle       INTEGER CHECK (score_securite_parcelle BETWEEN 0 AND 100),
    created_at_parcelle           TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_parcelle           TIMESTAMPTZ NOT NULL DEFAULT now(),
    code_statut                   VARCHAR(20) NOT NULL DEFAULT 'disponible'
                                  REFERENCES statut(code_statut),
    numero_compte                 UUID NOT NULL REFERENCES compte(numero_compte),
    CONSTRAINT geom_parcelle_valide CHECK (ST_IsValid(geom_parcelle))
);

CREATE INDEX idx_parcelle_geom ON parcelle USING GIST (geom_parcelle);
CREATE INDEX idx_parcelle_statut ON parcelle (code_statut);

CREATE OR REPLACE FUNCTION parcelle_avant_ecriture() RETURNS trigger AS $$
BEGIN
    NEW.superficie_calculee_parcelle := ROUND(ST_Area(ST_Transform(NEW.geom_parcelle, 29702))::numeric, 2);
    NEW.updated_at_parcelle := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_parcelle_avant_ecriture ON parcelle;
CREATE TRIGGER trg_parcelle_avant_ecriture
BEFORE INSERT OR UPDATE ON parcelle
FOR EACH ROW EXECUTE FUNCTION parcelle_avant_ecriture();

-- ENVIRONNEMENT
CREATE TABLE environnement (
    numero_environnement     SERIAL PRIMARY KEY,
    nom_environnement        VARCHAR(150) NOT NULL UNIQUE,
    categorie_environnement  categorie_environnement_enum NOT NULL,
    type_environnement       type_environnement_enum NOT NULL,
    niveau_environnement     niveau_environnement_enum
);

-- FOURNIR
CREATE TABLE fournir (
    numero_parcelle       VARCHAR(30) NOT NULL REFERENCES parcelle(numero_parcelle) ON DELETE CASCADE,
    numero_environnement  INTEGER NOT NULL REFERENCES environnement(numero_environnement) ON DELETE CASCADE,
    distance_fournir      NUMERIC(10,2) CHECK (distance_fournir >= 0),
    PRIMARY KEY (numero_parcelle, numero_environnement)
);

-- STATUT VENTE
CREATE TABLE statut_vente (
    code_statut_vente     VARCHAR(20) PRIMARY KEY,
    libelle_statut_vente  VARCHAR(50) NOT NULL,
    couleur_statut_vente  VARCHAR(7)  NOT NULL
);

INSERT INTO statut_vente (code_statut_vente, libelle_statut_vente, couleur_statut_vente) VALUES
    ('en_attente',        'En attente',        '#b45309'),
    ('geometre_affecte',  'Geometre affecte',  '#2563eb'),
    ('leve_recu',         'Leve recu',         '#7c3aed'),
    ('approuvee',         'Approuvee',         '#2e9e5b'),
    ('refusee',           'Refusee',           '#c0392b'),
    ('terminee',          'Terminee',          '#4b5363'),
    ('conclue',           'Conclue',           '#4b5563');

-- VENTE
CREATE SEQUENCE IF NOT EXISTS parcelle_vente_seq START 1;

CREATE TYPE type_document_vente_enum AS ENUM (
    'notoriete',
    'cin_recto',
    'cin_verso',
    'certificat_situation_juridique',
    'plan_topographique',
    'photo_terrain',
    'copie_certificat_foncier'
);

-- Le dossier de vente est cree avant la parcelle : le vendeur declare le
-- terrain, l'admin examine, puis un geometre renseigne la parcelle.
CREATE TABLE vente (
    numero_vente         SERIAL PRIMARY KEY,
    numero_parcelle      VARCHAR(30) REFERENCES parcelle(numero_parcelle) ON DELETE SET NULL,
    numero_compte        UUID NOT NULL REFERENCES compte(numero_compte),
    code_statut_vente    VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                         REFERENCES statut_vente(code_statut_vente),
    cin_vendeur          VARCHAR(30),
    qualite_vendeur      qualite_vendeur_enum NOT NULL DEFAULT 'proprietaire',
    code_region          VARCHAR(10),
    code_commune         VARCHAR(20),
    code_fokontany       VARCHAR(20),
    lieu_dit             VARCHAR(255),
    prix_declare_vente   NUMERIC(16,2) CHECK (prix_declare_vente >= 0),
    superficie_declaree_vente NUMERIC(14,2) CHECK (superficie_declaree_vente >= 0),
    litige_vente         BOOLEAN NOT NULL DEFAULT FALSE,
    statut_foncier_vente statut_foncier_vente_enum,
    duplicata_titre_vente BOOLEAN NOT NULL DEFAULT FALSE,
    engagement_honneur   BOOLEAN NOT NULL DEFAULT FALSE,
    engagement_verification BOOLEAN NOT NULL DEFAULT FALSE,
    engagement_presence  BOOLEAN NOT NULL DEFAULT FALSE,
    numero_geometre      UUID REFERENCES compte(numero_compte),
    date_affectation_geometre TIMESTAMPTZ,
    commentaire_admin_vente TEXT,
    created_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vente_statut ON vente (code_statut_vente);
CREATE INDEX idx_vente_region ON vente (code_region);
CREATE INDEX idx_vente_commune ON vente (code_commune);
CREATE INDEX idx_vente_fokontany ON vente (code_fokontany);
CREATE INDEX idx_vente_geometre ON vente (numero_geometre);

-- Journal des transitions du dossier : qui a fait quoi, quand et pourquoi.
-- Les codes de statut sont conserves en texte pour garder la trace meme si un
-- statut est retire de `statut_vente`.
CREATE TABLE vente_historique (
    numero_historique     BIGSERIAL PRIMARY KEY,
    numero_vente          INTEGER NOT NULL REFERENCES vente(numero_vente) ON DELETE CASCADE,
    numero_compte         UUID REFERENCES compte(numero_compte) ON DELETE SET NULL,
    action_historique     VARCHAR(40) NOT NULL,
    ancien_statut         VARCHAR(20),
    nouveau_statut        VARCHAR(20),
    motif_historique      TEXT,
    created_at_historique TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vente_historique_vente
    ON vente_historique (numero_vente, created_at_historique);

-- Une parcelle peut avoir plusieurs ventes dans son historique, mais une
-- seule vente active a la fois. Une vente conclue libere la parcelle.
CREATE UNIQUE INDEX vente_numero_parcelle_active_unique
    ON vente (numero_parcelle)
    WHERE code_statut_vente <> 'conclue';

-- DOCUMENT VENTE
CREATE TABLE document_vente (
    numero_document         SERIAL PRIMARY KEY,
    numero_vente            INTEGER NOT NULL REFERENCES vente(numero_vente) ON DELETE CASCADE,
    type_document           type_document_vente_enum NOT NULL,
    chemin_document         TEXT NOT NULL,
    nom_original_document   VARCHAR(255) NOT NULL,
    mime_document           VARCHAR(100) NOT NULL,
    taille_document         INTEGER NOT NULL CHECK (taille_document >= 0),
    created_at_document     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (numero_vente, type_document)
);

-- DEMANDES DE VISITE OU D'ACHAT
CREATE TABLE statut_demande (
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
    ('expiree',            'Expiree',                '#6b7280');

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

CREATE TABLE demande (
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

CREATE UNIQUE INDEX demande_active_unique
    ON demande (numero_acheteur, numero_parcelle, type_demande)
    WHERE code_statut_demande IN (
        'en_attente_vendeur',
        'contre_proposition',
        'creneau_confirme',
        'a_planifier_admin'
    );

CREATE INDEX idx_demande_vendeur_statut
    ON demande (numero_vendeur, code_statut_demande);
CREATE INDEX idx_demande_acheteur
    ON demande (numero_acheteur);
CREATE INDEX idx_demande_parcelle
    ON demande (numero_parcelle);
CREATE INDEX idx_demande_admin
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

CREATE TABLE disponibilite (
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

CREATE INDEX idx_disponibilite_demande
    ON disponibilite (numero_demande);

CREATE TABLE rendez_vous (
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

CREATE TABLE notification (
    numero_notification   SERIAL PRIMARY KEY,
    numero_compte         UUID NOT NULL REFERENCES compte(numero_compte),
    numero_demande        INTEGER REFERENCES demande(numero_demande) ON DELETE SET NULL,
    numero_vente          INTEGER REFERENCES vente(numero_vente) ON DELETE CASCADE,
    canal_notification    canal_notification_enum NOT NULL DEFAULT 'app',
    type_notification     VARCHAR(30) NOT NULL,
    message_notification  TEXT NOT NULL,
    envoye_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
    lu_at                 TIMESTAMPTZ
);

CREATE INDEX idx_notification_non_lues
    ON notification (numero_compte)
    WHERE lu_at IS NULL;

CREATE INDEX idx_notification_vente
    ON notification (numero_vente)
    WHERE numero_vente IS NOT NULL;

CREATE INDEX idx_notification_compte_date
    ON notification (numero_compte, envoye_at DESC);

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

CREATE TABLE transaction (
    numero_transaction  SERIAL PRIMARY KEY,
    code_transaction    VARCHAR(20) NOT NULL UNIQUE DEFAULT generer_code_transaction(),
    numero_parcelle     VARCHAR(30) NOT NULL REFERENCES parcelle(numero_parcelle),
    numero_vendeur      UUID NOT NULL REFERENCES compte(numero_compte),
    numero_acheteur     UUID NOT NULL REFERENCES compte(numero_compte),
    numero_demande      INTEGER REFERENCES demande(numero_demande) ON DELETE SET NULL,
    prix_convenu        NUMERIC(16,2) CHECK (prix_convenu >= 0),
    date_transaction    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_transaction_parcelle
    ON transaction (numero_parcelle);
CREATE INDEX idx_transaction_demande
    ON transaction (numero_demande)
    WHERE numero_demande IS NOT NULL;
