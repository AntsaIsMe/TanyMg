-- Schema extracted from databaseMVP1.sql for PostgreSQL with PostGIS

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Cleanup old types and tables to ensure a clean state during init
DROP TABLE IF EXISTS document_vente CASCADE;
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
DROP TYPE IF EXISTS categorie_environnement_enum CASCADE;
DROP TYPE IF EXISTS type_environnement_enum CASCADE;
DROP TYPE IF EXISTS niveau_environnement_enum CASCADE;
DROP TYPE IF EXISTS type_document_vente_enum CASCADE;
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
CREATE TYPE categorie_environnement_enum AS ENUM ('reseau', 'risque');
CREATE TYPE type_environnement_enum AS ENUM ('route', 'eau', 'electricite', 'inondation', 'erosion');
CREATE TYPE niveau_environnement_enum AS ENUM ('faible', 'moyen', 'eleve');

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
    ('vendu',      'Vendu',      '#c0392b');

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
    ('en_attente', 'En attente', '#b45309'),
    ('approuvee',  'Approuvee',  '#2e9e5b'),
    ('refusee',    'Refusee',    '#c0392b'),
    ('terminee',   'Terminee',   '#4b5363');

-- VENTE
CREATE SEQUENCE IF NOT EXISTS parcelle_vente_seq START 1;

CREATE TYPE type_document_vente_enum AS ENUM ('notoriete', 'cin_recto', 'cin_verso');

CREATE TABLE vente (
    numero_vente         SERIAL PRIMARY KEY,
    numero_parcelle      VARCHAR(30) NOT NULL UNIQUE REFERENCES parcelle(numero_parcelle) ON DELETE CASCADE,
    numero_compte        UUID NOT NULL REFERENCES compte(numero_compte),
    code_statut_vente    VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                         REFERENCES statut_vente(code_statut_vente),
    created_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_vente_statut ON vente (code_statut_vente);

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
