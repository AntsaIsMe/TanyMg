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
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte utilisateur ou géomètre
 *     description: |
 *       Inscription publique. Le rôle est limité à `USER` (acheteur ou vendeur)
 *       et `GEOM` (géomètre) : `ADMIN` est refusé. Le mot de passe est haché en
 *       bcrypt et le compte est créé sans jeton ; le client redirige vers la
 *       connexion. Les pièces d'identité sont facultatives.
 *     operationId: registerCompte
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
 *                 minLength: 2
 *                 maxLength: 100
 *               telephone_compte:
 *                 type: string
 *                 example: '0344980505'
 *               password_compte:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 72
 *               code_role:
 *                 type: string
 *                 enum: [USER, GEOM]
 *               adresse:
 *                 type: string
 *                 maxLength: 255
 *               cin_recto:
 *                 type: string
 *                 format: binary
 *               cin_verso:
 *                 type: string
 *                 format: binary
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       '201':
 *         description: Compte créé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '409':
 *         description: Numéro et rôle déjà utilisés, ou mot de passe déjà associé au numéro.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 redirect:
 *                   type: string
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/auth/admin-invite/{token}:
 *   get:
 *     tags: [Authentification]
 *     summary: Vérifier un lien d'invitation administrateur
 *     description: |
 *       Renvoie l'administrateur émetteur si l'invitation existe, n'a pas été
 *       utilisée et n'est pas expirée. Utilisé par la page `/auth/admin`.
 *     operationId: validateAdminInvite
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Invitation valide.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     idAdmin:
 *                       type: string
 *                       format: uuid
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/auth/register-admin:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte administrateur depuis une invitation
 *     description: |
 *       Le rôle est forcé à `ADMIN` côté serveur. L'invitation est consommée
 *       dans la même transaction que la création du compte : elle ne peut pas
 *       servir deux fois.
 *     operationId: registerAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [token, nom_compte, telephone_compte, password_compte]
 *             properties:
 *               token:
 *                 type: string
 *               nom_compte:
 *                 type: string
 *               telephone_compte:
 *                 type: string
 *                 example: '0344980505'
 *               password_compte:
 *                 type: string
 *               adresse:
 *                 type: string
 *               cin_recto:
 *                 type: string
 *                 format: binary
 *               cin_verso:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '201':
 *         description: Compte administrateur créé.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CompteEnvelope'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '409':
 *         description: Numéro et rôle déjà utilisés, ou mot de passe déjà associé au numéro.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/auth/admin-invites:
 *   post:
 *     tags: [Authentification]
 *     summary: Générer un lien d'invitation administrateur
 *     description: |
 *       Réservé aux comptes `ADMIN`. Le jeton en clair n'est renvoyé qu'une
 *       fois ; seule son empreinte SHA-256 est stockée. Validité : 72 heures,
 *       usage unique.
 *     operationId: createAdminInvite
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '201':
 *         description: Invitation créée.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                     path:
 *                       type: string
 *                       example: /auth/admin?idadmin=...&token=...
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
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
