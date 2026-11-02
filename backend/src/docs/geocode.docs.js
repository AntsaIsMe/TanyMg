/**
 * Annotations OpenAPI des endpoints /api/geocode.
 *
 * Règle de service : Nominatim (instance publique) interdit l'autocomplétion.
 * Seul `/search` l'interroge ; `/suggestions` reste entièrement local (PostGIS).
 */

/**
 * @openapi
 * /api/geocode/search:
 *   get:
 *     tags: [Géocodage]
 *     summary: Rechercher un lieu à Madagascar
 *     description: |
 *       Géocode une adresse ou un lieu libre via Nominatim, restreint à Madagascar
 *       (`countrycodes=mg`).
 *
 *       Contraintes imposées par la politique d'usage de Nominatim :
 *       - un appel toutes les 1 s maximum côté serveur, avec file d'attente et déduplication ;
 *       - cache mémoire à durée de vie limitée ;
 *       - `429` + `Retry-After` quand la file dépasse ~3 s ;
 *       - `User-Agent` descriptif ;
 *       - attribution `© OpenStreetMap contributors` obligatoire dans la réponse.
 *
 *       **Pas d'autocomplétion** : utilisez `/api/geocode/suggestions` pendant la saisie.
 *
 *       Filtres administratifs : `region` et `commune` acceptent un **code** (`MG11`,
 *       `MG11122001`) ou un **nom**. Un nom n'est accepté que s'il désigne une seule zone
 *       (insensible à la casse et aux accents) ; sinon la réponse est une erreur `400`
 *       listant les `candidates`. Quand une zone est fournie, sa bbox est envoyée à
 *       Nominatim (`viewbox` + `bounded=1`), les résultats sont sur-échantillonnés (2×`limit`)
 *       puis filtrés par un test PostGIS exact (`ST_Contains`) avant d'être tronqués à `limit`.
 *     operationId: searchPlaces
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         description: Texte recherché (adresse, quartier, lieu-dit).
 *         schema:
 *           type: string
 *           maxLength: 200
 *           example: Ivandry Antananarivo
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Nombre de résultats renvoyés (plafonné à 20).
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 20
 *           default: 5
 *       - in: query
 *         name: region
 *         required: false
 *         description: Code de région (`MG11`) ou nom unique (`Analamanga`).
 *         schema:
 *           type: string
 *           example: MG11
 *       - in: query
 *         name: commune
 *         required: false
 *         description: |
 *           Code de commune (`MG11122001`) ou nom unique (`5e Arrondissement`). Doit
 *           appartenir à `region` quand les deux paramètres sont fournis.
 *         schema:
 *           type: string
 *           example: MG11122001
 *     responses:
 *       '200':
 *         description: Résultats géocodés, avec l'attribution OpenStreetMap.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeSearchEnvelope'
 *             example:
 *               message: geocode results fetched successfully
 *               data:
 *                 - place_id: 123456
 *                   osm_type: way
 *                   osm_id: 987654
 *                   display_name: Ivandry, 5e Arrondissement, Antananarivo, Analamanga, Madagascar
 *                   name: Ivandry
 *                   type: suburb
 *                   lat: -18.876
 *                   lon: 47.525
 *                   boundingbox: [-18.89, -18.86, 47.51, 47.54]
 *               attribution: © OpenStreetMap contributors
 *       '400':
 *         description: |
 *           Paramètre `q` manquant ou invalide, `limit` non entier positif, ou nom de
 *           région/commune inconnu ou ambigu. Dans ce dernier cas, `candidates` liste les
 *           codes possibles à réutiliser dans la requête.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeError'
 *             examples:
 *               nomAmbigu:
 *                 summary: Nom de commune ambigu
 *                 value:
 *                   error: « Fiadanana » désigne plusieurs communes, précisez un code.
 *                   param: commune
 *                   candidates:
 *                     - code: MG11103290
 *                       name: Fiadanana
 *                     - code: MG11104130
 *                       name: Fiadanana
 *       '429':
 *         description: Trop de requêtes en attente ; réessayez après `Retry-After` secondes.
 *         headers:
 *           Retry-After:
 *             description: Délai d'attente conseillé, en secondes.
 *             schema:
 *               type: integer
 *               example: 3
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeError'
 *       '502':
 *         description: Nominatim injoignable ou réponse invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeError'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/geocode/suggestions:
 *   get:
 *     tags: [Géocodage]
 *     summary: Suggestions locales pendant la saisie
 *     description: |
 *       Autocomplétion **entièrement locale** : cet endpoint ne contacte jamais Nominatim,
 *       dont la politique d'usage interdit l'autocomplétion.
 *
 *       La recherche porte sur les parcelles et sur les régions, communes et fokontany
 *       seedés par `npm run seed:admin`. Les noms utilisent `unaccent` (casse et accents
 *       ignorés) et `pg_trgm` (similarité trigram, complétée par une recherche de
 *       préfixe). Les codes administratifs (`MG11`, `MG11117312`, ...) et les numéros de
 *       parcelle sont reconnus tels quels, et les codes `MG` acceptent aussi un préfixe.
 *       Chaque résultat porte un `bbox` pour cadrer la carte. Les résultats sont classés
 *       par pertinence, puis tronqués à `limit`.
 *
 *       Utiliser `/api/geocode/search` pour la recherche soumise par l'utilisateur
 *       (repli Nominatim).
 *     operationId: getPlaceSuggestions
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         description: Nom de lieu, code administratif ou numéro de parcelle (2 caractères minimum).
 *         schema:
 *           type: string
 *           minLength: 2
 *           maxLength: 200
 *           example: PARC-VONTO
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Nombre de suggestions renvoyées (plafonné à 20).
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 20
 *           default: 5
 *     responses:
 *       '200':
 *         description: Suggestions classées par pertinence.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeSuggestionEnvelope'
 *             example:
 *               message: geocode suggestions fetched successfully
 *               data:
 *                 - level: parcelle
 *                   code: PARC-VONTO-001
 *                   name: PARC-VONTO-001
 *                   display_name: PARC-VONTO-001
 *                   lat: -18.983
 *                   lon: 47.422
 *                   bbox:
 *                     minLon: 47.4208
 *                     minLat: -18.9862
 *                     maxLon: 47.4234
 *                     maxLat: -18.9807
 *                 - level: fokontany
 *                   code: MG11122001006
 *                   name: Ivandry
 *                   display_name: Ivandry, 5e Arrondissement, Analamanga
 *                   lat: -18.876
 *                   lon: 47.525
 *                   bbox:
 *                     minLon: 47.51
 *                     minLat: -18.89
 *                     maxLon: 47.54
 *                     maxLat: -18.86
 *       '400':
 *         description: Paramètre `q` manquant ou trop court, ou `limit` invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeError'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
