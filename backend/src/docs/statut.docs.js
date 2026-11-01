/**
 * Annotations OpenAPI des endpoints /api/statut.
 */

/**
 * @openapi
 * /api/statut:
 *   get:
 *     tags: [Statut]
 *     summary: Lister tous les statuts
 *     description: |
 *       Trois statuts sont insérés par `db/schema.sql` : `disponible`, `reserve`, `vendu`.
 *     operationId: getAllStatuts
 *     parameters:
 *       - $ref: '#/components/parameters/OrderByStatut'
 *       - $ref: '#/components/parameters/OrderDir'
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatutListEnvelope'
 *             example:
 *               message: statuts fetched successfully
 *               data:
 *                 - code_statut: disponible
 *                   libelle_statut: Disponible
 *                   couleur_statut: '#2e9e5b'
 *                 - code_statut: reserve
 *                   libelle_statut: Reserve
 *                   couleur_statut: '#e8a317'
 *                 - code_statut: vendu
 *                   libelle_statut: Vendu
 *                   couleur_statut: '#c0392b'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Statut]
 *     summary: Créer un statut
 *     operationId: createStatut
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutCreate'
 *           example:
 *             code_statut: en_vente
 *             libelle_statut: En vente
 *             couleur_statut: '#1e88e5'
 *     responses:
 *       '201':
 *         description: Statut créé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatutEnvelope'
 *             example:
 *               message: statut created successfully
 *               data:
 *                 code_statut: en_vente
 *                 libelle_statut: En vente
 *                 couleur_statut: '#1e88e5'
 *       '400':
 *         description: |
 *           Champs obligatoires manquants :
 *           `code_statut, libelle_statut and couleur_statut are required`.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: code_statut, libelle_statut and couleur_statut are required
 *       '500':
 *         description: |
 *           Erreur serveur. Un `code_statut` déjà existant viole la clé primaire
 *           et renvoie également 500 (aucun 409 n'est implémenté).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: internal server error
 *
 * /api/statut/{id}:
 *   get:
 *     tags: [Statut]
 *     summary: Récupérer un statut
 *     operationId: getStatutById
 *     parameters:
 *       - $ref: '#/components/parameters/StatutCode'
 *     responses:
 *       '200':
 *         description: Statut trouvé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatutEnvelope'
 *             example:
 *               message: statut fetched successfully
 *               data:
 *                 code_statut: disponible
 *                 libelle_statut: Disponible
 *                 couleur_statut: '#2e9e5b'
 *       '404':
 *         description: Statut introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: statut not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Statut]
 *     summary: Mettre à jour un statut
 *     description: |
 *       Mise à jour partielle via `COALESCE`. `code_statut` est la clé et n'est pas modifiable.
 *     operationId: updateStatut
 *     parameters:
 *       - $ref: '#/components/parameters/StatutCode'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutUpdate'
 *           example:
 *             libelle_statut: Disponible immédiatement
 *             couleur_statut: '#27ae60'
 *     responses:
 *       '200':
 *         description: Statut mis à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatutEnvelope'
 *       '404':
 *         description: Statut introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: statut not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Statut]
 *     summary: Supprimer un statut
 *     description: |
 *       Refusé (500) si des parcelles référencent encore ce statut
 *       (`parcelle.code_statut` n'a pas de `ON DELETE CASCADE`).
 *     operationId: removeStatut
 *     parameters:
 *       - $ref: '#/components/parameters/StatutCode'
 *     responses:
 *       '200':
 *         description: Statut supprimé.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: statut deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     code_statut:
 *                       type: string
 *                       example: en_vente
 *       '404':
 *         description: Statut introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: statut not found
 *       '500':
 *         description: |
 *           Erreur serveur, notamment violation de clé étrangère si des parcelles utilisent ce statut.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: internal server error
 */
