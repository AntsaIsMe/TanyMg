/**
 * Documentation des endpoints de l'API.
 */

/**
 * @openapi
 * /api/test-debug:
 *   get:
 *     tags: [Debug]
 *     summary: Test de lecture
 *     responses:
 *       '200':
 *         description: OK
 */

/**
 * @openapi
 * tags:
 *   - Parcelle
 *   - Environnement
 *   - Statut
 *   - Fournir
 *   - Utilisateur
 *
 * /api/parcelle:
 *   get:
 *     tags: [Parcelle]
 *     summary: Liste toutes les parcelles
 *     operationId: getAllParcelles
 *     responses:
 *       '200':
 *         description: Liste récupérée avec succès.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageEnvelope'
 *
 *   post:
 *     tags: [Parcelle]
 *     summary: Crée une nouvelle parcelle
 *     operationId: createParcelle
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParcelleCreate'
 *     responses:
 *       '201':
 *         description: Parcelle créée.
 *
 * /api/parcelle/{id}:
 *   get:
 *     tags: [Parcelle]
 *     summary: Récupère une parcelle par son numéro
 *     operationId: getParcelleById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Parcelle trouvée.
 *
 *   put:
 *     tags: [Parcelle]
 *     summary: Met à jour une parcelle
 *     operationId: updateParcelle
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParcelleUpdate'
 *     responses:
 *       '200':
 *         description: Parcelle mise à jour.
 *
 *   delete:
 *     tags: [Parcelle]
 *     summary: Supprime une parcelle
 *     operationId: removeParcelle
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Parcelle supprimée.
 *
 * /api/environnement:
 *   get:
 *     tags: [Environnement]
 *     summary: Liste tous les environnements
 *     operationId: getAllEnvironnements
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Environnement]
 *     summary: Crée un environnement
 *     operationId: createEnvironnement
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementCreate'
 *     responses:
 *       '201':
 *         description: Environnement créé.
 *
 * /api/environnement/{id}:
 *   get:
 *     tags: [Environnement]
 *     summary: Récupère un environnement par ID
 *     operationId: getEnvironnementById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Environnement trouvé.
 *
 *   put:
 *     tags: [Environnement]
 *     summary: Met à jour un environnement
 *     operationId: updateEnvironnement
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementUpdate'
 *     responses:
 *       '200':
 *         description: Environnement mis à jour.
 *
 *   delete:
 *     tags: [Environnement]
 *     summary: Supprime un environnement
 *     operationId: removeEnvironnement
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Environnement supprimé.
 *
 * /api/statut:
 *   get:
 *     tags: [Statut]
 *     summary: Liste tous les statuts
 *     operationId: getAllStatuts
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Statut]
 *     summary: Crée un statut
 *     operationId: createStatut
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutCreate'
 *     responses:
 *       '201':
 *         description: Statut créé.
 *
 * /api/statut/{id}:
 *   get:
 *     tags: [Statut]
 *     summary: Récupère un statut par code
 *     operationId: getStatutById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Statut trouvé.
 *
 *   put:
 *     tags: [Statut]
 *     summary: Met à jour un statut
 *     operationId: updateStatut
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutUpdate'
 *     responses:
 *       '200':
 *         description: Statut mis à jour.
 *
 *   delete:
 *     tags: [Statut]
 *     summary: Supprime un statut
 *     operationId: removeStatut
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Statut supprimé.
 *
 * /api/fournir:
 *   get:
 *     tags: [Fournir]
 *     summary: Liste toutes les relations parcelle-environnement
 *     operationId: getAllFournir
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Fournir]
 *     summary: Crée une relation parcelle-environnement
 *     operationId: createFournir
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirCreate'
 *     responses:
 *       '201':
 *         description: Relation créée.
 *
 * /api/fournir/{numero_parcelle}/{numero_environnement}:
 *   get:
 *     tags: [Fournir]
 *     summary: Récupère une relation spécifique
 *     operationId: getFournirById
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Relation trouvée.
 *
 *   put:
 *     tags: [Fournir]
 *     summary: Met à jour la distance d'une relation
 *     operationId: updateFournir
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirUpdate'
 *     responses:
 *       '200':
 *         description: Distance mise à jour.
 *
 *   delete:
 *     tags: [Fournir]
 *     summary: Supprime une relation
 *     operationId: removeFournir
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Relation supprimée.
 *
 * /api/user:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Liste tous les utilisateurs
 *     operationId: getAllUsers
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Utilisateur]
 *     summary: Crée un utilisateur
 *     operationId: createUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *     responses:
 *       '201':
 *         description: Utilisateur créé.
 *
 * /api/user/{id}:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Récupère un utilisateur par ID
 *     operationId: getUserById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Utilisateur trouvé.
 *
 *   put:
 *     tags: [Utilisateur]
 *     summary: Met à jour un utilisateur
 *     operationId: updateUser
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *     responses:
 *       '200':
 *         description: Utilisateur mis à jour.
 *
 *   delete:
 *     tags: [Utilisateur]
 *     summary: Supprime un utilisateur
 *     operationId: removeUser
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Utilisateur supprimé.
 * '#/components/schemas/MessageEnvelope'
 *       '400':
 *         description: Données invalides (ex: géométrie non MultiPolygon).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/parcelle/{id}:
 *   get:
 *     tags: [Parcelle]
 *     summary: Récupère une parcelle par son numéro
 *     operationId: getParcelleById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Numéro de la parcelle (ex: PARC-TEST-001).
 *     responses:
 *       '200':
 *         description: Parcelle trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageEnvelope'
 *       '404':
 *         description: Parcelle non trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 *   put:
 *     tags: [Parcelle]
 *     summary: Met à jour une parcelle
 *     operationId: updateParcelle
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ParcelleUpdate'
 *     responses:
 *       '200':
 *         description: Parcelle mise à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageEnvelope'
 *       '400':
 *         description: Aucun champ à mettre à jour.
 *       '404':
 *         description: Parcelle non trouvée.
 *
 *   delete:
 *     tags: [Parcelle]
 *     summary: Supprime une parcelle
 *     operationId: removeParcelle
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Parcelle supprimée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageEnvelope'
 *       '404':
 *         description: Parcelle non trouvée.
 *
 * /api/environnement:
 *   get:
 *     tags: [Environnement]
 *     summary: Liste tous les environnements
 *     operationId: getAllEnvironnements
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageEnvelope'
 *
 *   post:
 *     tags: [Environnement]
 *     summary: Crée un environnement
 *     operationId: createEnvironnement
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementCreate'
 *     responses:
 *       '201':
 *         description: Environnement créé.
 *       '400':
 *         description: Erreur de validation ou doublon de nom.
 *
 * /api/environnement/{id}:
 *   get:
 *     tags: [Environnement]
 *     summary: Récupère un environnement par ID
 *     operationId: getEnvironnementById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Environnement trouvé.
 *
 *   put:
 *     tags: [Environnement]
 *     summary: Met à jour un environnement
 *     operationId: updateEnvironnement
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EnvironnementUpdate'
 *     responses:
 *       '200':
 *         description: Environnement mis à jour.
 *
 *   delete:
 *     tags: [Environnement]
 *     summary: Supprime un environnement
 *     operationId: removeEnvironnement
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Environnement supprimé.
 *
 * /api/statut:
 *   get:
 *     tags: [Statut]
 *     summary: Liste tous les statuts
 *     operationId: getAllStatuts
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Statut]
 *     summary: Crée un statut
 *     operationId: createStatut
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutCreate'
 *     responses:
 *       '201':
 *         description: Statut créé.
 *
 * /api/statut/{id}:
 *   get:
 *     tags: [Statut]
 *     summary: Récupère un statut par code
 *     operationId: getStatutById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Code du statut (ex: disponible).
 *     responses:
 *       '200':
 *         description: Statut trouvé.
 *
 *   put:
 *     tags: [Statut]
 *     summary: Met à jour un statut
 *     operationId: updateStatut
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StatutUpdate'
 *     responses:
 *       '200':
 *         description: Statut mis à jour.
 *
 *   delete:
 *     tags: [Statut]
 *     summary: Supprime un statut
 *     operationId: removeStatut
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Statut supprimé.
 *
 * /api/fournir:
 *   get:
 *     tags: [Fournir]
 *     summary: Liste toutes les relations parcelle-environnement
 *     operationId: getAllFournir
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Fournir]
 *     summary: Crée une relation parcelle-environnement
 *     operationId: createFournir
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirCreate'
 *     responses:
 *       '201':
 *         description: Relation créée.
 *
 * /api/fournir/{numero_parcelle}/{numero_environnement}:
 *   get:
 *     tags: [Fournir]
 *     summary: Récupère une relation spécifique
 *     operationId: getFournirById
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *         description: Numéro de la parcelle.
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'environnement.
 *     responses:
 *       '200':
 *         description: Relation trouvée.
 *
 *   put:
 *     tags: [Fournir]
 *     summary: Met à jour la distance d'une relation
 *     operationId: updateFournir
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FournirUpdate'
 *     responses:
 *       '200':
 *         description: Distance mise à jour.
 *
 *   delete:
 *     tags: [Fournir]
 *     summary: Supprime une relation
 *     operationId: removeFournir
 *     parameters:
 *       - in: path
 *         name: numero_parcelle
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: numero_environnement
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Relation supprimée.
 *
 * /api/user:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Liste tous les utilisateurs
 *     operationId: getAllUsers
 *     responses:
 *       '200':
 *         description: Liste récupérée.
 *
 *   post:
 *     tags: [Utilisateur]
 *     summary: Crée un utilisateur
 *     operationId: createUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *     responses:
 *       '201':
 *         description: Utilisateur créé.
 *
 * /api/user/{id}:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Récupère un utilisateur par ID
 *     operationId: getUserById
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Utilisateur trouvé.
 *
 *   put:
 *     tags: [Utilisateur]
 *     summary: Met à jour un utilisateur
 *     operationId: updateUser
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Compte'
 *     responses:
 *       '200':
 *         description: Utilisateur mis à jour.
 *
 *   delete:
 *     tags: [Utilisateur]
 *     summary: Supprime un utilisateur
 *     operationId: removeUser
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Utilisateur supprimé.
 */