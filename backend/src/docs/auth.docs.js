/**
 * Annotations OpenAPI des endpoints /api/auth.
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Ouvrir une session
 *     description: |
 *       Vérifie le mot de passe bcrypt du compte `numero` et renvoie un jeton JWT.
 *       `numero` est le numéro de téléphone (`compte.telephone_compte`) ; les espaces sont ignorés.
 *       Les comptes de demonstration (`npm run seed:demo`) utilisent le mot de passe `test1234`.
 *     operationId: loginCompte
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             numero: '0344980505'
 *             password: test1234
 *     responses:
 *       '200':
 *         description: Session ouverte, jeton renvoye.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginEnvelope'
 *             example:
 *               message: connexion réussie
 *               data:
 *                 token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 compte:
 *                   numero_compte: 1
 *                   nom_compte: Vendeur Test
 *                   telephone_compte: '0344980505'
 *                   role_compte: vendeur
 *                   created_at_compte: '2026-10-30T14:40:01.670Z'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Compte de la session courante
 *     description: |
 *       Renvoie le compte associe au jeton. Utile pour revalider une session
 *       stockee cote client apres un rechargement de page.
 *     operationId: getCompteCourant
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Compte de la session.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *             example:
 *               message: compte récupéré
 *               data:
 *                 numero_compte: 1
 *                 nom_compte: Vendeur Test
 *                 telephone_compte: '0344980505'
 *                 role_compte: vendeur
 *                 created_at_compte: '2026-10-30T14:40:01.670Z'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
