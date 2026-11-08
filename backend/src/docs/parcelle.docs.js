/**
 * Annotations OpenAPI des endpoints /api/parcelle.
 */

/**
 * @openapi
 * /api/parcelle:
 *   get:
 *     tags: [Parcelle]
 *     summary: Lister toutes les parcelles
 *     description: |
 *       Renvoie toutes les parcelles avec leur géométrie GeoJSON.
 *       Aucune pagination n'est appliquée : le paramètre `orderBy` ne sert qu'au tri.
 *
 *       **Filtres administratifs** : `region`, `commune` et `fokontany` acceptent un
 *       **code** (`MG11`, `MG11122001`, `MG11122001006`) ou un **nom**. Un nom n'est accepté
 *       que s'il désigne une seule zone (insensible à la casse et aux accents) ; sinon la
 *       réponse est une erreur `400` listant les `candidates`. Les filtres sont cumulables
 *       et se combinent avec le tri.
 *
 *       Le test spatial est `ST_Intersects` (et non `ST_Within`) : une parcelle à cheval
 *       sur deux communes apparaît volontairement dans les résultats des deux communes.
 *     operationId: getAllParcelles
 *     parameters:
 *       - $ref: '#/components/parameters/OrderByParcelle'
 *       - $ref: '#/components/parameters/OrderDir'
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
 *           Code de commune (`MG11122001`) ou nom unique. Doit appartenir à `region`
 *           quand les deux paramètres sont fournis.
 *         schema:
 *           type: string
 *           example: MG11122001
 *       - in: query
 *         name: fokontany
 *         required: false
 *         description: |
 *           Code de fokontany (`MG11122001006`) ou nom unique. Doit appartenir à
 *           `commune`/`region` quand ces paramètres sont fournis.
 *         schema:
 *           type: string
 *           example: MG11122001006
 *       - in: query
 *         name: q
 *         required: false
 *         description: |
 *           Recherche libre, insensible à la casse et aux accents, sur le numéro de
 *           parcelle et la référence du titre. Un `q` vide est ignoré.
 *         schema:
 *           type: string
 *           maxLength: 100
 *           example: PARC-VONTO
 *       - in: query
 *         name: statut
 *         required: false
 *         description: Code de commercialisation existant (`statut.code_statut`).
 *         schema:
 *           type: string
 *           example: disponible
 *       - in: query
 *         name: statut_juridique
 *         required: false
 *         description: Statut juridique de la parcelle.
 *         schema:
 *           type: string
 *           enum: [titre, certificat_foncier, non_titre]
 *       - in: query
 *         name: reseau
 *         required: false
 *         description: |
 *           Type de réseau présent à proximité de la parcelle (via `fournir` et
 *           `environnement`). Les risques (`inondation`, `erosion`) ne sont pas des réseaux.
 *         schema:
 *           type: string
 *           enum: [route, eau, electricite]
 *       - in: query
 *         name: distance_max
 *         required: false
 *         description: |
 *           Distance maximale, en mètres, entre la parcelle et l'environnement
 *           (`fournir.distance_fournir`). Sans `reseau`, s'applique à tout environnement.
 *         schema:
 *           type: number
 *           minimum: 0
 *           example: 200
 *     responses:
 *       '200':
 *         description: Liste filtrée et triée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParcelleListEnvelope'
 *             example:
 *               message: parcelles fetched successfully
 *               data:
 *                 - numero_parcelle: PARC-TEST-001
 *                   superficie_calculee_parcelle: 1500.42
 *                   superficie_declaree_parcelle: 1500
 *                   prix_parcelle: 25000000
 *                   statut_juridique_parcelle: titre
 *                   reference_titre_parcelle: TIT-001
 *                   methode_leve_parcelle: gnss
 *                   precision_cm_parcelle: 5
 *                   date_leve_parcelle: '2026-01-01'
 *                   litige_parcelle: false
 *                   score_securite_parcelle: 85
 *                   created_at_parcelle: '2026-02-14T09:30:00.000Z'
 *                   updated_at_parcelle: '2026-02-14T09:30:00.000Z'
 *                   code_statut: disponible
 *                   numero_compte: 1
 *                   geom_parcelle:
 *                     type: MultiPolygon
 *                     coordinates:
 *                       - - - [156.819053051956644, -46.798503926446053]
 *                           - [156.818426517139102, -46.798284451350135]
 *                           - [156.818099515685077, -46.797521191583741]
 *                           - [156.819235488426358, -46.797592509282531]
 *                           - [156.819790523028189, -46.798173082800361]
 *                           - [156.819053051956644, -46.798503926446053]
 *       '400':
 *         description: |
 *           Nom de région/commune/fokontany inconnu ou ambigu, code de `statut`
 *           inexistant, `statut_juridique` ou `reseau` hors énumération, ou
 *           `distance_max` non numérique. Pour un nom ambigu, `candidates` liste les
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
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Parcelle]
 *     summary: Créer une parcelle
 *     description: |
 *       `superficie_calculee_parcelle` est calculée automatiquement par un trigger PostgreSQL
 *       (reprojection EPSG:29702) et ne doit pas être fournie.
 *     operationId: createParcelle
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParcelleCreate'
 *           example:
 *             numero_parcelle: PARC-TEST-002
 *             geom_parcelle:
 *               type: MultiPolygon
 *               coordinates:
 *                 - - - [156.819053051956644, -46.798503926446053]
 *                     - [156.818426517139102, -46.798284451350135]
 *                     - [156.818099515685077, -46.797521191583741]
 *                     - [156.819235488426358, -46.797592509282531]
 *                     - [156.819790523028189, -46.798173082800361]
 *                     - [156.819053051956644, -46.798503926446053]
 *             superficie_declaree_parcelle: 1500
 *             prix_parcelle: 25000000
 *             statut_juridique_parcelle: titre
 *             reference_titre_parcelle: TIT-002
 *             methode_leve_parcelle: gnss
 *             precision_cm_parcelle: 5
 *             date_leve_parcelle: '2026-01-01'
 *             litige_parcelle: false
 *             score_securite_parcelle: 85
 *             code_statut: disponible
 *             numero_compte: 1
 *     responses:
 *       '201':
 *         description: Parcelle créée (la géométrie renvoyée est relue depuis PostGIS).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParcelleEnvelope'
 *             example:
 *               message: parcelle created successfully
 *               data:
 *                 numero_parcelle: PARC-TEST-002
 *                 superficie_calculee_parcelle: 1500.42
 *                 code_statut: disponible
 *                 numero_compte: 1
 *       '400':
 *         description: |
 *           Champs obligatoires manquants ou géométrie d'un autre type que `MultiPolygon`.
 *           Messages possibles :
 *           `numero_parcelle, geometry, statut_juridique_parcelle, methode_leve_parcelle, code_statut and numero_compte are required`
 *           et `geometry type must be MultiPolygon`.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: geometry type must be MultiPolygon
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/parcelle/{id}:
 *   get:
 *     tags: [Parcelle]
 *     summary: Récupérer une parcelle
 *     operationId: getParcelleById
 *     parameters:
 *       - $ref: '#/components/parameters/ParcelleId'
 *     responses:
 *       '200':
 *         description: Parcelle trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParcelleEnvelope'
 *             example:
 *               message: parcelle fetched successfully
 *               data:
 *                 numero_parcelle: PARC-TEST-001
 *                 code_statut: disponible
 *                 numero_compte: 1
 *                 identification:
 *                   region: Analamanga
 *                   commune: Antananarivo Renivohitra
 *                   fokontany: Ivandry
 *                   lieu_dit: Ambohijatovo
 *                 mainData:
 *                   surface: 1500.42
 *                   surfaceDeclaree: 1500
 *                   price: 250000000
 *                 legalStatus:
 *                   type: titre
 *                   statutFoncier: titre_immacule
 *                   duplicataTitre: false
 *       '404':
 *         description: Aucune parcelle avec ce numéro.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: parcelle not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Parcelle]
 *     summary: Mettre à jour une parcelle
 *     description: |
 *       Mise à jour partielle : seuls les champs envoyés sont écrits.
 *       `numero_parcelle` et `superficie_calculee_parcelle` ne sont pas modifiables.
 *     operationId: updateParcelle
 *     parameters:
 *       - $ref: '#/components/parameters/ParcelleId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParcelleUpdate'
 *           example:
 *             prix_parcelle: 27500000
 *             code_statut: reserve
 *             litige_parcelle: true
 *     responses:
 *       '200':
 *         description: Parcelle mise à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParcelleEnvelope'
 *             example:
 *               message: parcelle updated successfully
 *               data:
 *                 numero_parcelle: PARC-TEST-001
 *                 prix_parcelle: 27500000
 *                 code_statut: reserve
 *       '400':
 *         description: |
 *           Corps vide (`no fields to update`) ou géométrie d'un autre type que `MultiPolygon`.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: no fields to update
 *       '404':
 *         description: Parcelle introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: parcelle not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Parcelle]
 *     summary: Supprimer une parcelle
 *     description: Les lignes `fournir` liées sont supprimées en cascade.
 *     operationId: removeParcelle
 *     parameters:
 *       - $ref: '#/components/parameters/ParcelleId'
 *     responses:
 *       '200':
 *         description: Parcelle supprimée.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: parcelle deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     numero_parcelle:
 *                       type: string
 *                       example: PARC-TEST-001
 *       '404':
 *         description: Parcelle introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: parcelle not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/parcelle/list:
 *   get:
 *     tags: [Parcelle]
 *     summary: Lister les parcelles pour un affichage tabulaire
 *     description: |
 *       Variante paginée et allégée de `GET /api/parcelle` : la géométrie n'est pas
 *       renvoyée, la région, la commune, le fokontany et le libellé du statut sont joints.
 *
 *       Les filtres et le tri sont identiques à `GET /api/parcelle`. Quand une parcelle
 *       chevauche plusieurs zones administratives, la zone qui couvre la plus grande
 *       surface est retenue.
 *     operationId: getParcelleList
 *     parameters:
 *       - $ref: '#/components/parameters/OrderByParcelle'
 *       - $ref: '#/components/parameters/OrderDir'
 *       - in: query
 *         name: page
 *         required: false
 *         description: Page demandée, à partir de 1.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         description: Nombre de parcelles par page.
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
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
 *         description: Code de commune (`MG11122001`) ou nom unique, rattaché à `region` si fourni.
 *         schema:
 *           type: string
 *           example: MG11122001
 *       - in: query
 *         name: fokontany
 *         required: false
 *         description: Code de fokontany (`MG11122001006`) ou nom unique, rattaché à `commune` si fourni.
 *         schema:
 *           type: string
 *           example: MG11122001006
 *       - in: query
 *         name: q
 *         required: false
 *         description: |
 *           Recherche libre, insensible à la casse et aux accents, sur le numéro de
 *           parcelle et la référence du titre. Un `q` vide est ignoré.
 *         schema:
 *           type: string
 *           maxLength: 100
 *           example: PARC-VONTO
 *       - in: query
 *         name: statut
 *         required: false
 *         description: Code de commercialisation existant (`statut.code_statut`).
 *         schema:
 *           type: string
 *           example: disponible
 *       - in: query
 *         name: statut_juridique
 *         required: false
 *         schema:
 *           type: string
 *           enum: [titre, certificat_foncier, non_titre]
 *       - in: query
 *         name: reseau
 *         required: false
 *         schema:
 *           type: string
 *           enum: [route, eau, electricite]
 *       - in: query
 *         name: distance_max
 *         required: false
 *         description: Distance maximale en mètres vers un environnement.
 *         schema:
 *           type: number
 *           minimum: 0
 *           example: 200
 *     responses:
 *       '200':
 *         description: Page de parcelles, sans géométrie.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ParcelleListPageEnvelope'
 *             example:
 *               message: parcelles fetched successfully
 *               data:
 *                 - numero_parcelle: PARC-VONTO-001
 *                   region: Analamanga
 *                   commune: Antananarivo Atsimondrano
 *                   fokontany: Antanety II
 *                   prix_parcelle: 2500000000
 *                   superficie_calculee_parcelle: 1000000
 *                   statut_juridique_parcelle: certificat_foncier
 *                   code_statut: vendu
 *                   libelle_statut: Vendu
 *                   couleur_statut: '#c0392b'
 *               meta:
 *                 page: 1
 *                 limit: 10
 *                 total: 5
 *                 totalPages: 1
 *       '400':
 *         description: |
 *           `page` ou `limit` invalide, nom administratif ambigu ou inconnu, statut
 *           inexistant, énumération hors liste.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: limit must be an integer between 1 and 50
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
