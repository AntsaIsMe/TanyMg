-- Annulation du lot 1.
-- A executer sur une copie avant toute utilisation en production.
--
-- La restauration de l'unicite de vente(numero_parcelle) echoue volontairement
-- si plusieurs ventes existent deja pour une meme parcelle. Il faut alors
-- traiter ces lignes avant de relancer le down.

BEGIN;

DROP TABLE IF EXISTS notification;
DROP TABLE IF EXISTS transaction;
DROP TABLE IF EXISTS rendez_vous;
DROP TABLE IF EXISTS disponibilite;
DROP TABLE IF EXISTS demande;
DROP TABLE IF EXISTS statut_demande;

DROP FUNCTION IF EXISTS demande_avant_ecriture() CASCADE;
DROP FUNCTION IF EXISTS rendez_vous_avant_ecriture() CASCADE;
DROP FUNCTION IF EXISTS generer_code_demande() CASCADE;
DROP FUNCTION IF EXISTS generer_code_transaction() CASCADE;

DROP SEQUENCE IF EXISTS demande_code_seq;
DROP SEQUENCE IF EXISTS transaction_code_seq;

DROP TYPE IF EXISTS type_demande_enum;
DROP TYPE IF EXISTS statut_rdv_enum;
DROP TYPE IF EXISTS canal_notification_enum;

DROP INDEX IF EXISTS vente_numero_parcelle_active_unique;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'vente_numero_parcelle_key'
          AND conrelid = 'vente'::regclass
    ) THEN
        IF EXISTS (
            SELECT 1
            FROM vente
            GROUP BY numero_parcelle
            HAVING count(*) > 1
        ) THEN
            RAISE EXCEPTION
                'Des ventes multiples existent pour une meme parcelle : nettoyez-les avant le down.';
        END IF;

        ALTER TABLE vente
            ADD CONSTRAINT vente_numero_parcelle_key UNIQUE (numero_parcelle);
    END IF;
END
$$;

DELETE FROM statut_vente
WHERE code_statut_vente = 'conclue'
  AND NOT EXISTS (
      SELECT 1 FROM vente WHERE code_statut_vente = 'conclue'
  );

DELETE FROM statut
WHERE code_statut = 'indisponible'
  AND NOT EXISTS (
      SELECT 1 FROM parcelle WHERE code_statut = 'indisponible'
  );

-- btree_gist n'est pas supprimee : elle peut deja exister et servir a
-- d'autres contraintes de la base.

COMMIT;
