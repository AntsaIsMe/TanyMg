-- Administrative boundaries used by geocoding suggestions and parcelle filters.
--
-- This file is idempotent and intentionally kept out of db/schema.sql (which is
-- destructive): it can be applied on an existing database at any time.
-- Scope: Analamanga (MG11) and Itasy (MG13) only, seeded by scripts/seed-admin.js.
--
-- Sources: OCHA/HDX Madagascar admin boundaries (adm1 = region, adm3 = commune,
-- adm4 = fokontany). Codes are the reference; names are only accepted when unique.

CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- unaccent() is STABLE, hence unusable in an index expression.
-- This IMMUTABLE wrapper makes trigram indexes possible. The dictionary must be
-- schema-qualified: inlining during CREATE INDEX resolves it with the index
-- expression's search_path, where a bare 'unaccent' is not found.
CREATE OR REPLACE FUNCTION f_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
STRICT
AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- REGION (adm1)
CREATE TABLE IF NOT EXISTS region (
    code_region   VARCHAR(10) PRIMARY KEY,
    nom_region    VARCHAR(150) NOT NULL,
    geom_region   geometry(MultiPolygon, 4326) NOT NULL,
    CONSTRAINT geom_region_valide CHECK (ST_IsValid(geom_region))
);

CREATE INDEX IF NOT EXISTS idx_region_geom ON region USING GIST (geom_region);
CREATE INDEX IF NOT EXISTS idx_region_nom ON region (f_unaccent(lower(nom_region)));
CREATE INDEX IF NOT EXISTS idx_region_nom_trgm
    ON region USING GIN (f_unaccent(lower(nom_region)) gin_trgm_ops);

-- COMMUNE (adm3)
CREATE TABLE IF NOT EXISTS commune (
    code_commune  VARCHAR(20) PRIMARY KEY,
    nom_commune   VARCHAR(150) NOT NULL,
    code_region   VARCHAR(10) NOT NULL REFERENCES region(code_region) ON DELETE CASCADE,
    geom_commune  geometry(MultiPolygon, 4326) NOT NULL,
    CONSTRAINT geom_commune_valide CHECK (ST_IsValid(geom_commune))
);

CREATE INDEX IF NOT EXISTS idx_commune_geom ON commune USING GIST (geom_commune);
CREATE INDEX IF NOT EXISTS idx_commune_region ON commune (code_region);
CREATE INDEX IF NOT EXISTS idx_commune_nom ON commune (f_unaccent(lower(nom_commune)));
CREATE INDEX IF NOT EXISTS idx_commune_nom_trgm
    ON commune USING GIN (f_unaccent(lower(nom_commune)) gin_trgm_ops);

-- FOKONTANY (adm4)
CREATE TABLE IF NOT EXISTS fokontany (
    code_fokontany  VARCHAR(20) PRIMARY KEY,
    nom_fokontany   VARCHAR(150) NOT NULL,
    code_commune    VARCHAR(20) NOT NULL REFERENCES commune(code_commune) ON DELETE CASCADE,
    geom_fokontany  geometry(MultiPolygon, 4326) NOT NULL,
    CONSTRAINT geom_fokontany_valide CHECK (ST_IsValid(geom_fokontany))
);

CREATE INDEX IF NOT EXISTS idx_fokontany_geom ON fokontany USING GIST (geom_fokontany);
CREATE INDEX IF NOT EXISTS idx_fokontany_commune ON fokontany (code_commune);
CREATE INDEX IF NOT EXISTS idx_fokontany_nom ON fokontany (f_unaccent(lower(nom_fokontany)));
CREATE INDEX IF NOT EXISTS idx_fokontany_nom_trgm
    ON fokontany USING GIN (f_unaccent(lower(nom_fokontany)) gin_trgm_ops);

-- Defensive: CREATE TABLE IF NOT EXISTS keeps an existing parcelle table, whose
-- geometry index must exist for the ST_Intersects filters of GET /api/parcelle.
CREATE INDEX IF NOT EXISTS idx_parcelle_geom ON parcelle USING GIST (geom_parcelle);
