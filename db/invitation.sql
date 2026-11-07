-- Invitations à la création d'un compte administrateur.
-- Le jeton en clair n'est jamais stocke : seule son empreinte SHA-256 l'est.
CREATE TABLE IF NOT EXISTS invitation_admin (
    id_invitation        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_admin             UUID NOT NULL REFERENCES compte(numero_compte) ON DELETE CASCADE,
    token_hash           CHAR(64) NOT NULL UNIQUE,
    expires_at_admin     TIMESTAMPTZ NOT NULL,
    used_at_admin        TIMESTAMPTZ,
    created_at_admin     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS invitation_admin_valid_idx
    ON invitation_admin (expires_at_admin)
    WHERE used_at_admin IS NULL;
