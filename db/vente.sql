-- Migration idempotente : dossier de vente (section 1).
-- A appliquer sur une base existante avec `npm run migrate:vente`.
-- Une installation neuve passe par db/schema.sql, qui contient deja ces objets.

CREATE TABLE IF NOT EXISTS statut_vente (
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
    ('conclue',           'Conclue',           '#4b5563')
ON CONFLICT (code_statut_vente) DO NOTHING;

CREATE SEQUENCE IF NOT EXISTS parcelle_vente_seq START 1;

DO $$
BEGIN
    CREATE TYPE qualite_vendeur_enum AS ENUM (
        'proprietaire',
        'heritier',
        'mandataire',
        'societe'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    CREATE TYPE statut_foncier_vente_enum AS ENUM (
        'titre_immacule',
        'cadastre',
        'non_titre_certificat',
        'autre'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    CREATE TYPE type_document_vente_enum AS ENUM (
        'notoriete',
        'cin_recto',
        'cin_verso',
        'certificat_situation_juridique',
        'plan_topographique',
        'photo_terrain',
        'copie_certificat_foncier'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

ALTER TYPE type_document_vente_enum ADD VALUE IF NOT EXISTS 'certificat_situation_juridique';
ALTER TYPE type_document_vente_enum ADD VALUE IF NOT EXISTS 'plan_topographique';
ALTER TYPE type_document_vente_enum ADD VALUE IF NOT EXISTS 'photo_terrain';
ALTER TYPE type_document_vente_enum ADD VALUE IF NOT EXISTS 'copie_certificat_foncier';

CREATE TABLE IF NOT EXISTS vente (
    numero_vente         SERIAL PRIMARY KEY,
    numero_parcelle      VARCHAR(30) REFERENCES parcelle(numero_parcelle) ON DELETE SET NULL,
    numero_compte        UUID NOT NULL REFERENCES compte(numero_compte),
    code_statut_vente    VARCHAR(20) NOT NULL DEFAULT 'en_attente'
                         REFERENCES statut_vente(code_statut_vente),
    created_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at_vente     TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE vente ALTER COLUMN numero_parcelle DROP NOT NULL;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS cin_vendeur VARCHAR(30);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS qualite_vendeur qualite_vendeur_enum
    NOT NULL DEFAULT 'proprietaire';
ALTER TABLE vente ADD COLUMN IF NOT EXISTS code_region VARCHAR(10);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS code_commune VARCHAR(20);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS code_fokontany VARCHAR(20);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS lieu_dit VARCHAR(255);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS prix_declare_vente NUMERIC(16,2)
    CHECK (prix_declare_vente >= 0);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS superficie_declaree_vente NUMERIC(14,2)
    CHECK (superficie_declaree_vente >= 0);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS litige_vente BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS statut_foncier_vente statut_foncier_vente_enum;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS duplicata_titre_vente BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS engagement_honneur BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS engagement_verification BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS engagement_presence BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS numero_geometre UUID
    REFERENCES compte(numero_compte);
ALTER TABLE vente ADD COLUMN IF NOT EXISTS date_affectation_geometre TIMESTAMPTZ;
ALTER TABLE vente ADD COLUMN IF NOT EXISTS commentaire_admin_vente TEXT;

-- La parcelle est creee apres le dossier : sa suppression ne doit pas effacer
-- l'historique du dossier.
ALTER TABLE vente DROP CONSTRAINT IF EXISTS vente_numero_parcelle_fkey;
ALTER TABLE vente ADD CONSTRAINT vente_numero_parcelle_fkey
    FOREIGN KEY (numero_parcelle) REFERENCES parcelle(numero_parcelle) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_vente_statut ON vente (code_statut_vente);
CREATE INDEX IF NOT EXISTS idx_vente_region ON vente (code_region);
CREATE INDEX IF NOT EXISTS idx_vente_commune ON vente (code_commune);
CREATE INDEX IF NOT EXISTS idx_vente_fokontany ON vente (code_fokontany);
CREATE INDEX IF NOT EXISTS idx_vente_geometre ON vente (numero_geometre);

-- Remappage des anciens codes vers le workflow actuel. Les codes cibles sont
-- inseres plus haut, donc la mise a jour passe meme si les anciens existent
-- encore. Les anciens statuts sont ensuite retires.
UPDATE vente
   SET code_statut_vente = 'geometre_affecte',
       updated_at_vente = now()
 WHERE code_statut_vente IN ('en_examen', 'geometre_assigne');

UPDATE vente
   SET code_statut_vente = 'leve_recu',
       updated_at_vente = now()
 WHERE code_statut_vente = 'geometre_soumis';

DELETE FROM statut_vente
 WHERE code_statut_vente IN ('en_examen', 'geometre_assigne', 'geometre_soumis');

CREATE UNIQUE INDEX IF NOT EXISTS vente_numero_parcelle_active_unique
    ON vente (numero_parcelle)
    WHERE code_statut_vente <> 'conclue';

-- Journal des transitions du dossier : qui a fait quoi, quand et pourquoi.
CREATE TABLE IF NOT EXISTS vente_historique (
    numero_historique     BIGSERIAL PRIMARY KEY,
    numero_vente          INTEGER NOT NULL REFERENCES vente(numero_vente) ON DELETE CASCADE,
    numero_compte         UUID REFERENCES compte(numero_compte) ON DELETE SET NULL,
    action_historique     VARCHAR(40) NOT NULL,
    ancien_statut         VARCHAR(20),
    nouveau_statut        VARCHAR(20),
    motif_historique      TEXT,
    created_at_historique TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vente_historique_vente
    ON vente_historique (numero_vente, created_at_historique);

-- Les frontieres administratives viennent de db/admin_schema.sql, applique
-- apres db/schema.sql. Les FK ne sont creees que si ces tables existent.
DO $$
BEGIN
    IF to_regclass('public.region') IS NOT NULL THEN
        ALTER TABLE vente ADD CONSTRAINT vente_code_region_fkey
            FOREIGN KEY (code_region) REFERENCES region(code_region);
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    IF to_regclass('public.commune') IS NOT NULL THEN
        ALTER TABLE vente ADD CONSTRAINT vente_code_commune_fkey
            FOREIGN KEY (code_commune) REFERENCES commune(code_commune);
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
    IF to_regclass('public.fokontany') IS NOT NULL THEN
        ALTER TABLE vente ADD CONSTRAINT vente_code_fokontany_fkey
            FOREIGN KEY (code_fokontany) REFERENCES fokontany(code_fokontany);
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END
$$;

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

-- Une notification peut pointer vers un dossier de vente, comme elle pointe
-- deja vers une demande. La suppression du dossier efface la notification.
ALTER TABLE notification ADD COLUMN IF NOT EXISTS numero_vente INTEGER
    REFERENCES vente(numero_vente) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_notification_vente
    ON notification (numero_vente)
    WHERE numero_vente IS NOT NULL;
