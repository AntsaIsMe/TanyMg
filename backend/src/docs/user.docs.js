/**
 * Annotations OpenAPI des endpoints /api/user.
 *
 * Les routes sont protegees par `requireAuth`. Les images du CIN sont
 * optionnelles et envoyees en multipart sous `cin_recto` / `cin_verso`.
 * Elles sont stockees sous `UPLOADS_DIR/comptes/<numero_compte>/`.
 */

/**
 * @openapi
 * /api/user:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Lister les comptes
 *     operationId: getAllUsers
 *     responses:
 *       '200':
 *         description: Liste des comptes, sans mot de passe.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteListEnvelope'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Utilisateur]
 *     summary: Créer un compte
 *     description: |
 *       Les champs `cin_recto` et `cin_verso` sont optionnels. Formats acceptés :
 *       JPEG, PNG, WebP ou PDF, 10 Mo maximum par fichier. Les fichiers sont
 *       renommés (horodatage + aléatoire) et stockés sous
 *       `UPLOADS_DIR/comptes/<numero_compte>/`.
 *     operationId: createUser
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [nom_compte, telephone_compte, password_compte, code_role]
 *             properties:
 *               nom_compte:
 *                 type: string
 *                 example: Vendeur Test
 *               telephone_compte:
 *                 type: string
 *                 pattern: '^0[0-9]{9}$'
 *                 example: '0344980505'
 *               password_compte:
 *                 type: string
 *                 format: password
 *                 example: password
 *               code_role:
 *                 type: string
 *                 enum: [ADMIN, USER, GEOM]
 *                 example: USER
 *               adresse:
 *                 type: string
 *                 example: Rue 1, Tana
 *               cin_recto:
 *                 type: string
 *                 format: binary
 *               cin_verso:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '201':
 *         description: Compte créé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *       '400':
 *         description: Champs requis manquants, doublon ou fichier invalide.
 *       '409':
 *         description: Mot de passe déjà utilisé pour ce numéro.
 *       '413':
 *         description: Fichier trop volumineux.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/user/{id}:
 *   get:
 *     tags: [Utilisateur]
 *     summary: Récupérer un compte
 *     operationId: getUserById
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     responses:
 *       '200':
 *         description: Compte trouvé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *       '404':
 *         description: Compte introuvable.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   put:
 *     tags: [Utilisateur]
 *     summary: Mettre à jour un compte
 *     description: |
 *       Met à jour `adresse`, `verifie` et, si fournis, les fichiers `cin_recto`
 *       et `cin_verso`. Les anciens fichiers remplacés sont supprimés du disque.
 *     operationId: updateUser
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               adresse:
 *                 type: string
 *               verifie:
 *                 type: boolean
 *               cin_recto:
 *                 type: string
 *                 format: binary
 *               cin_verso:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '200':
 *         description: Compte mis à jour.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *       '400':
 *         description: Aucun champ fourni, valeur invalide ou fichier invalide.
 *       '404':
 *         description: Compte introuvable.
 *       '413':
 *         description: Fichier trop volumineux.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   delete:
 *     tags: [Utilisateur]
 *     summary: Supprimer un compte
 *     description: Supprime le compte et son dossier de fichiers CIN.
 *     operationId: removeUser
 *     parameters:
 *       - $ref: '#/components/parameters/CompteId'
 *     responses:
 *       '200':
 *         description: Compte supprimé.
 *       '404':
 *         description: Compte introuvable.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
