/**
 * Annotations OpenAPI des endpoints /api/fournir (clé composée).
 */

/**
 * @openapi
 * /api/fournir:
 *   get:
 *     tags: [Fournir]
 *     summary: Lister toutes les relations parcelle-environnement
 *     description: Résultat trié par `numero_parcelle` puis `numero_environnement`.
 *     operationId: getAllFournir
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FournirListEnvelope'
 *             example:
 *               message: fournir relations fetched successfully
 *               data:
 *                 - numero_parcelle: PARC-TEST-001
 *                   numero_environnement: 1
 *                   distance_fournir: 15.5
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Fournir]
 *     summary: Créer une relation parcelle-environnement
 *     description: |
 *       La parcelle et l'environnement doivent exister (404 sinon).
 *       Une paire déjà associée viole la clé primaire composée et renvoie 500.
 *     operationId: createFournir
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirCreate'
 *           example:
 *             numero_parcelle: PARC-TEST-002
 *             numero_environnement: 1
 *             distance_fournir: 42.75
 *     responses:
 *       '201':
 *         description: Relation créée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FournirEnvelope'
 *             example:
 *               message: fournir created successfully
 *               data:
 *                 numero_parcelle: PARC-TEST-002
 *                 numero_environnement: 1
 *                 distance_fournir: 42.75
 *       '400':
 *         description: |
 *           Clé incomplète : `numero_parcelle and numero_environnement are required`.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: numero_parcelle and numero_environnement are required
 *       '404':
 *         description: La parcelle ou l'environnement référencé n'existe pas.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               parcelle:
 *                 value:
 *                   error: parcelle not found
 *               environnement:
 *                 value:
 *                   error: environnement not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/fournir/{numero_parcelle}/{numero_environnement}:
 *   get:
 *     tags: [Fournir]
 *     summary: Récupérer une relation
 *     operationId: getFournirById
 *     parameters:
 *       - $ref: '#/components/parameters/FournirParcelle'
 *       - $ref: '#/components/parameters/FournirEnvironnement'
 *     responses:
 *       '200':
 *         description: Relation trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FournirEnvelope'
 *       '404':
 *         description: Relation introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: fournir not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Fournir]
 *     summary: Mettre à jour la distance d'une relation
 *     description: |
 *       Seul `distance_fournir` est modifiable. La clé de la relation ne peut pas changer :
 *       pour la déplacer, supprimez puis recréez.
 *     operationId: updateFournir
 *     parameters:
 *       - $ref: '#/components/parameters/FournirParcelle'
 *       - $ref: '#/components/parameters/FournirEnvironnement'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirUpdate'
 *           example:
 *             distance_fournir: 38.2
 *     responses:
 *       '200':
 *         description: Distance mise à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FournirEnvelope'
 *             example:
 *               message: fournir updated successfully
 *               data:
 *                 numero_parcelle: PARC-TEST-001
 *                 numero_environnement: 1
 *                 distance_fournir: 38.2
 *       '400':
 *         description: '`distance_fournir` absent du corps : `distance_fournir is required`.'
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: distance_fournir is required
 *       '404':
 *         description: Relation introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: fournir not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Fournir]
 *     summary: Supprimer une relation
 *     operationId: removeFournir
 *     parameters:
 *       - $ref: '#/components/parameters/FournirParcelle'
 *       - $ref: '#/components/parameters/FournirEnvironnement'
 *     responses:
 *       '200':
 *         description: Relation supprimée.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: fournir deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     numero_parcelle:
 *                       type: string
 *                       example: PARC-TEST-001
 *                     numero_environnement:
 *                       type: integer
 *                       example: 1
 *       '404':
 *         description: Relation introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: fournir not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
