-- Migration idempotente : dossier de vente (section 1).
-- A appliquer sur une base existante avec `npm run migrate:vente`.
-- Une installation neuve passe par db/schema.sql, qui contient deja ces objets.

CREATE TABLE IF NOT EXISTS statut_vente (
    code_statut_vente     VARCHAR(20) PRIMARY KEY,
    libelle_statut_vente  VARCHAR(50) NOT NULL,
    couleur_statut_vente  VARCHAR(7)  NOT NULL
);

INSERT INTO statut_vente (code_statut_vente, libelle_statut_vente, couleur_statut_vente) VALUES
    ('en_attente', 'En attente', '#b45309'),
    ('approuvee',  'Approuvee',  '#2e9e5b'),
    ('refusee',    'Refusee',    '#c0392b'),
    ('terminee',   'Terminee',   '#4b5563')
ON CONFLICT (code_statut_vente) DO NOTHING;

CREATE SEQUENCE IF NOT EXISTS parcelle_vente_seq START 1;

DO $$
BEGIN
    CREATE TYPE type_document_vente_enum AS ENUM ('notoriete', 'cin_recto', 'cin_verso');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS vente (
    numero_vente         SERIAL PRIMARY KEY,
    numero_parcelle      VARCHAR(30) NOT NULL UNIQUE REFERENCES parcelle(numero_parcelle) ON DELETE CASCADE,
    numero_compte        INTEGER NOT NULL REFERENCES compte(numero_compte),
    code_statut_vente    VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                         REFERENCES statut_vente(code_statut_vente),
    created_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vente_statut ON vente (code_statut_vente);

CREATE TABLE IF NOT EXISTS document_vente (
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
