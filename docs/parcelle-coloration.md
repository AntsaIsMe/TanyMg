# Coloration des parcelles sur la carte

La carte Leaflet affiche les parcelles en GeoJSON et colore chaque polygone
avec la couleur définie par son statut de vente.

## Sources de données

Deux endpoints existants sont utilisés, sans modification du backend :

| Endpoint | Usage |
|---|---|
| `GET /api/parcelle` | Géométries `MultiPolygon` et `code_statut` de chaque parcelle |
| `GET /api/statut` | Correspondance `code_statut` → `libelle_statut`, `couleur_statut` |

La jointure est faite côté client sur `code_statut`. La table `statut` reste
donc l'unique source de vérité pour les couleurs.

## Architecture

Le frontend suit une chaîne stricte `api → services → hooks → composants`.

```text
frontend/src/
├── api/
│   ├── client.js              # fetch centralisé, erreurs HTTP, AbortSignal
│   ├── parcelleApi.js         # GET /api/parcelle
│   ├── statutApi.js           # GET /api/statut
│   └── geocodeApi.js          # GET /api/geocode/*
├── services/
│   ├── parcelleService.js     # normalisation des parcelles
│   ├── statutColor.js         # validation des couleurs (module pur)
│   ├── statutService.js       # chargement, map code → statut
│   ├── parcelleMapper.js      # FeatureCollection GeoJSON + légende
│   ├── parcelleMapService.js  # chargement et composition des deux ressources
│   └── geocodeService.js      # normalisation des résultats de géocodage
├── hooks/
│   ├── useParcelleMap.js      # état React, abort, retry
│   ├── useUserLocation.js     # position du navigateur (repli Vontovorona)
│   └── useGeocoding.js        # état React du géocodage
└── components/map/
    ├── ParcelleLayer.jsx      # rendu GeoJSON et popups
    ├── ParcelleLegend.jsx     # légende et bouton Recentrer
    ├── FitToParcelles.jsx     # recadrage initial (parcelles proches)
    └── MapNotice.jsx          # chargement / erreur / état vide
```

Aucun `fetch` n'est présent dans les services, les hooks ou les composants.
Seul `api/client.js` appelle `fetch`.

## Rendu

- `fillColor` : `couleur_statut` du statut associé.
- Couleur de repli : `#6b7280` si le statut est inconnu ou si la couleur
  renvoyée n'est pas au format `#RRGGBB`.
- Contour blanc, remplissage semi-transparent, épaissi au survol.
- Popup : numéro de parcelle, statut, surface calculée et prix.
- Légende : pastilles de couleur, libellés et nombre de parcelles par statut.
- Bouton **Recentrer** : recadre la carte sur l'étendue de toutes les parcelles.
- À l'ouverture, la carte se centre sur la **position de l'utilisateur** quand la
  géolocalisation du navigateur est accordée ; sinon elle se centre sur
  **Vontovorona**, où se trouvent les parcelles de démonstration. Une recherche
  lancée par l'utilisateur reste prioritaire sur ce centrage initial.
- Recadrage automatique une seule fois au premier chargement. Il est désactivé
  quand la géolocalisation est accordée (la carte suit l'utilisateur) et, sinon,
  limité aux parcelles situées à moins de 50 km du centre de repli (Vontovorona).
- Si `GET /api/statut` échoue, les parcelles restent affichées en gris.
- Si `GET /api/parcelle` échoue, un bandeau d'erreur propose **Réessayer**.

## Lancer en local

Le proxy Vite redirige `/api` vers le backend sur le port `3000`.

```bash
# Terminal 1 — backend (PostgreSQL/PostGIS requis)
cd backend
npm run dev

# Terminal 2 — frontend
cd frontend
npm run dev
```

Ouvrir <http://localhost:5173>.

Pour utiliser une autre URL de backend, définir `VITE_API_BASE_URL` au build,
ou modifier la cible du proxy dans `frontend/vite.config.js`.

## Vérifier

```bash
# Couleurs des statuts
curl http://localhost:3000/api/statut

# Parcelles et géométries
curl http://localhost:3000/api/parcelle
```

Dans Swagger UI (<http://localhost:3000/api-docs>), les mêmes endpoints sont
documentés avec leurs exemples.

## Changer une couleur

La couleur se modifie via l'API statut, puis un rechargement de la carte
suffit :

```bash
curl -X PUT http://localhost:3000/api/statut/disponible \
  -H "Content-Type: application/json" \
  -d '{"couleur_statut":"#1e88e5"}'
```

## Limites connues

- Les données de démonstration créées par `backend/scripts/init-db.js`
  placent `PARC-TEST-001` autour de `[156.819, -46.798]`, dans la mer de
  Tasman, volontairement hors des zones administratives seedées. Le recadrage
  initial l'ignore (limite de 50 km autour de Vontovorona) ; le bouton
  **Recentrer**, lui, cadre toujours l'étendue de toutes les parcelles et
  dézoome donc fortement. Les parcelles `PARC-VONTO-001/002/003` sont, elles,
  autour de Vontovorona (Analamanga).
- En production, le conteneur nginx doit proxifier `/api` vers le backend, ou
  le build doit définir `VITE_API_BASE_URL`.
- Aucun test unitaire frontend n'est encore configuré ; la validation repose
  sur `npm run lint`, `npm run build` et une vérification visuelle.
