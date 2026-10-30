/**
 * Schéma OpenAPI du compte utilisateur, documenté à titre de référence.
 * Source de vérité des champs : db/schema.sql (table `compte`).
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Compte:
 *       type: object
 *       description: >
 *         Compte utilisateur de la plateforme, documenté à titre de référence uniquement :
 *         aucun endpoint `/api/compte` n'est actuellement exposé par le backend.
 *         Le mot de passe est stocké sous forme de hash bcrypt et n'est jamais renvoyé
 *         par l'API.
 *       required:
 *         - numero_compte
 *         - nom_compte
 *         - email_compte
 *         - password_compte
 *         - role_compte
 *       properties:
 *         numero_compte:
 *           type: integer
 *           readOnly: true
 *           description: Identifiant technique auto-incrémenté du compte (clé primaire).
 *           example: 1
 *         nom_compte:
 *           type: string
 *           maxLength: 100
 *           description: Nom complet du titulaire du compte.
 *           example: Vendeur Test
 *         email_compte:
 *           type: string
 *           format: email
 *           maxLength: 150
 *           description: Adresse e-mail du compte (unique dans la base).
 *           example: vendeur.test@tany.mg
 *         password_compte:
 *           type: string
 *           maxLength: 255
 *           writeOnly: true
 *           description: Hash bcrypt du mot de passe (jamais exposé en lecture).
 *           example: '$2b$10$exempleDeHashBcryptNonUtilisable'
 *         role_compte:
 *           type: string
 *           enum:
 *             - vendeur
 *             - acheteur
 *             - admin
 *             - geometre
 *           description: Rôle du compte.
 *           example: vendeur
 *         created_at_compte:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           description: Date et heure de création du compte.
 *           example: '2026-01-01T08:00:00.000Z'
 */
