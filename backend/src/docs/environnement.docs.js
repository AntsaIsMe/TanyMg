/**
 * Annotations OpenAPI des endpoints /api/environnement.
 */

/**
 * @openapi
 * /api/environnement:
 *   get:
 *     tags: [Environnement]
 *     summary: Lister tous les environnements
 *     operationId: getAllEnvironnements
 *     parameters:
 *       - $ref: '#/components/parameters/OrderByEnvironnement'
 *       - $ref: '#/components/parameters/OrderDir'
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EnvironnementListEnvelope'
 *             example:
 *               message: environnements fetched successfully
 *               data:
 *                 - numero_environnement: 1
 *                   nom_environnement: Route principale
 *                   categorie_environnement: reseau
 *                   type_environnement: route
 *                   niveau_environnement: faible
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Environnement]
 *     summary: Créer un environnement
 *     operationId: createEnvironnement
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementCreate'
 *           example:
 *             nom_environnement: Rivière Ikopa
 *             categorie_environnement: risque
 *             type_environnement: inondation
 *             niveau_environnement: eleve
 *     responses:
 *       '201':
 *         description: Environnement créé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EnvironnementEnvelope'
 *             example:
 *               message: environnement created successfully
 *               data:
 *                 numero_environnement: 2
 *                 nom_environnement: Rivière Ikopa
 *                 categorie_environnement: risque
 *                 type_environnement: inondation
 *                 niveau_environnement: eleve
 *       '400':
 *         description: |
 *           Champs obligatoires manquants :
 *           `nom_environnement, categorie_environnement and type_environnement are required`.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: nom_environnement, categorie_environnement and type_environnement are required
 *       '500':
 *         description: |
 *           Erreur serveur. Un `nom_environnement` déjà utilisé viole la contrainte `UNIQUE`
 *           et renvoie également 500 (aucun 409 n'est implémenté).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: internal server error
 *
 * /api/environnement/{id}:
 *   get:
 *     tags: [Environnement]
 *     summary: Récupérer un environnement
 *     operationId: getEnvironnementById
 *     parameters:
 *       - $ref: '#/components/parameters/EnvironnementId'
 *     responses:
 *       '200':
 *         description: Environnement trouvé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EnvironnementEnvelope'
 *       '404':
 *         description: Environnement introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: environnement not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Environnement]
 *     summary: Mettre à jour un environnement
 *     description: |
 *       Mise à jour partielle via `COALESCE` : un champ absent ou `null` conserve sa valeur.
 *     operationId: updateEnvironnement
 *     parameters:
 *       - $ref: '#/components/parameters/EnvironnementId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementUpdate'
 *           example:
 *             niveau_environnement: moyen
 *     responses:
 *       '200':
 *         description: Environnement mis à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EnvironnementEnvelope'
 *       '404':
 *         description: Environnement introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: environnement not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Environnement]
 *     summary: Supprimer un environnement
 *     description: Les lignes `fournir` liées sont supprimées en cascade.
 *     operationId: removeEnvironnement
 *     parameters:
 *       - $ref: '#/components/parameters/EnvironnementId'
 *     responses:
 *       '200':
 *         description: Environnement supprimé.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: environnement deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     numero_environnement:
 *                       type: integer
 *                       example: 2
 *       '404':
 *         description: Environnement introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: environnement not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
