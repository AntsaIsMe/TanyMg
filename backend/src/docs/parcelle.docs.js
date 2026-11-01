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
 *     operationId: getAllParcelles
 *     parameters:
 *       - $ref: '#/components/parameters/OrderByParcelle'
 *       - $ref: '#/components/parameters/OrderDir'
 *     responses:
 *       '200':
 *         description: Liste récupérée.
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
 *                 superficie_calculee_parcelle: 1500.42
 *                 code_statut: disponible
 *                 numero_compte: 1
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
