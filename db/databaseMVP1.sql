-- Exécution :
--   createdb tany_mg
--   psql -d tany_mg -f 001_init.sql

CREATE EXTENSION IF NOT EXISTS postgis;

-- ENUMS
CREATE TYPE role_compte_enum AS ENUM ('vendeur', 'acheteur', 'admin', 'geometre');
CREATE TYPE statut_juridique_enum AS ENUM ('titre', 'certificat_foncier', 'non_titre');
CREATE TYPE methode_leve_enum AS ENUM ('gnss', 'digitalisation', 'plan_existant');
CREATE TYPE categorie_environnement_enum AS ENUM ('reseau', 'risque');
CREATE TYPE type_environnement_enum AS ENUM ('route', 'eau', 'electricite', 'inondation', 'erosion');
CREATE TYPE niveau_environnement_enum AS ENUM ('faible', 'moyen', 'eleve');

-- COMPTE
CREATE TABLE compte (
    numero_compte         SERIAL PRIMARY KEY,
    nom_compte            VARCHAR(100) NOT NULL,
    email_compte          VARCHAR(150) NOT NULL UNIQUE,
    password_compte       VARCHAR(255) NOT NULL,  -- hash (bcrypt), jamais en clair
    role_compte           role_compte_enum NOT NULL,
    created_at_compte     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- STATUT (statut de vente)
CREATE TABLE statut (
    code_statut           VARCHAR(20) PRIMARY KEY,
    libelle_statut        VARCHAR(50) NOT NULL,
    couleur_statut        VARCHAR(7)  NOT NULL
);

INSERT INTO statut (code_statut, libelle_statut, couleur_statut) VALUES
    ('disponible', 'Disponible', '#2e9e5b'),
    ('reserve',    'Réservé',    '#e8a317'),
    ('vendu',      'Vendu',      '#c0392b');

-- PARCELLE
CREATE TABLE parcelle (
    numero_parcelle               VARCHAR(30) PRIMARY KEY,
    geom_parcelle                 geometry(MultiPolygon, 4326) NOT NULL,
    superficie_calculee_parcelle  NUMERIC(14,2),   -- m², remplie par trigger (Laborde)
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
    numero_compte                 INTEGER NOT NULL REFERENCES compte(numero_compte),
    CONSTRAINT geom_parcelle_valide CHECK (ST_IsValid(geom_parcelle))
);

CREATE INDEX idx_parcelle_geom ON parcelle USING GIST (geom_parcelle);
CREATE INDEX idx_parcelle_statut ON parcelle (code_statut);

-- Calcul de la superficie (Laborde Madagascar, EPSG:29702 : à confirmer avec les géomètres)
CREATE FUNCTION parcelle_avant_ecriture() RETURNS trigger AS $$
BEGIN
    NEW.superficie_calculee_parcelle := ROUND(ST_Area(ST_Transform(NEW.geom_parcelle, 29702))::numeric, 2);
    NEW.updated_at_parcelle := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_parcelle_avant_ecriture
BEFORE INSERT OR UPDATE ON parcelle
FOR EACH ROW EXECUTE FUNCTION parcelle_avant_ecriture();

-- ENVIRONNEMENT
CREATE TABLE environnement (
    numero_environnement     SERIAL PRIMARY KEY,
    nom_environnement        VARCHAR(150) NOT NULL,
    categorie_environnement  categorie_environnement_enum NOT NULL,
    type_environnement       type_environnement_enum NOT NULL,
    niveau_environnement     niveau_environnement_enum
);

-- FOURNIR (PARCELLE - ENVIRONNEMENT, N-N)
CREATE TABLE fournir (
    numero_parcelle       VARCHAR(30) NOT NULL REFERENCES parcelle(numero_parcelle) ON DELETE CASCADE,
    numero_environnement  INTEGER NOT NULL REFERENCES environnement(numero_environnement) ON DELETE CASCADE,
    distance_fournir      NUMERIC(10,2) CHECK (distance_fournir >= 0),  -- mètres
    PRIMARY KEY (numero_parcelle, numero_environnement)
);