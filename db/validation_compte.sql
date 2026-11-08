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
-- Un compte non vérifié sans les deux faces CIN n'a pas de validation en attente.
DELETE FROM validation_compte v
USING compte c
WHERE v.numero_compte = c.numero_compte
  AND c.verifie = false
  AND v.statut = 'en_attente'
  AND (c.cin_recto IS NULL OR c.cin_verso IS NULL);

INSERT INTO validation_compte (numero_compte, statut, commentaire)
SELECT
    c.numero_compte,
    CASE
        WHEN c.verifie = true THEN 'valide'
        ELSE 'en_attente'
    END,
    NULL
FROM compte c
WHERE c.verifie = true
   OR (c.cin_recto IS NOT NULL AND c.cin_verso IS NOT NULL)
ON CONFLICT (numero_compte) DO NOTHING;
