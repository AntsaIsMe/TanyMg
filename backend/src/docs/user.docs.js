/**
 * Annotations OpenAPI des endpoints /api/user.
 *
 * À lire avant intégration : `userController.js` ne contient aucune requête SQL.
 * Les cinq handlers renvoient des valeurs d'exemple (dont `data: "res here"`) et
 * n'écrivent rien en base. Chaque opération est marquée `x-stub: true`.
 */

/**
 * @openapi
 * /api/user:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Lister les utilisateurs (stub)
 *     description: |
 *       **Non implémenté.** Renvoie toujours `200` avec `data: "res here"`.
 *       Aucune requête n'est faite sur la table `compte`.
 *     operationId: getAllUsers
 *     x-stub: true
 *     responses:
 *       '200':
 *         description: Réponse factice, indépendante du contenu de la base.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteListEnvelope'
 *             example:
 *               message: Fetch all datas successful
 *               data: res here
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Utilisateur]
 *     summary: Créer un utilisateur (stub)
 *     description: |
 *       **Non implémenté.** Renvoie `201` en recopiant le corps de la requête dans `data`.
 *       Le mot de passe n'est ni haché ni stocké.
 *     operationId: createUser
 *     x-stub: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *           example:
 *             nom_compte: Vendeur Test
 *             email_compte: vendeur.test@tany.mg
 *             password_compte: test1234
 *             role_compte: vendeur
 *     responses:
 *       '201':
 *         description: Écho du corps reçu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *             example:
 *               message: smthng created successfully
 *               data:
 *                 nom_compte: Vendeur Test
 *                 email_compte: vendeur.test@tany.mg
 *                 role_compte: vendeur
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/user/{id}:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Récupérer un utilisateur (stub)
 *     description: |
 *       **Non implémenté.** L'identifiant n'est pas utilisé : la réponse est constante.
 *     operationId: getUserById
 *     x-stub: true
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     responses:
 *       '200':
 *         description: Réponse factice.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *             example:
 *               message: Fetch ... with ID successful
 *               data: res here
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Utilisateur]
 *     summary: Mettre à jour un utilisateur (stub)
 *     description: |
 *       **Non implémenté.** Aucune écriture : `{ message: "Update successful " }` est renvoyé.
 *     operationId: updateUser
 *     x-stub: true
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *           example:
 *             nom_compte: Vendeur Test 2
 *             role_compte: geometre
 *     responses:
 *       '200':
 *         description: Réponse factice.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: 'Update successful '
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Utilisateur]
 *     summary: Supprimer un utilisateur (stub)
 *     description: |
 *       **Non implémenté.** Aucune suppression : `{ message: "Delete successful" }` est renvoyé.
 *     operationId: removeUser
 *     x-stub: true
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     responses:
 *       '200':
 *         description: Réponse factice.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Delete successful
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
