-- Table dédiée pour le statut de validation des comptes
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE TABLE IF NOT EXISTS validation_compte (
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

-- Index pour recherche rapide par statut
CREATE INDEX IF NOT EXISTS validation_compte_statut_idx ON validation_compte (statut);

-- Initialisation des comptes existants
INSERT INTO validation_compte (numero_compte, statut, commentaire)
SELECT
    c.numero_compte,
    CASE
        WHEN c.verifie = true THEN 'valide'
        ELSE 'en_attente'
    END,
    NULL
FROM compte c
ON CONFLICT (numero_compte) DO NOTHING;
