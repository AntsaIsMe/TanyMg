-- Numéro de carte d'identité, distinct des images recto/verso.
ALTER TABLE compte
  ADD COLUMN IF NOT EXISTS cin_numero VARCHAR(30);
