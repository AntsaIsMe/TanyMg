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
 *           Paramètre `q` manquant ou invalide, `limit` non entier positif.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GeocodeError'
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
