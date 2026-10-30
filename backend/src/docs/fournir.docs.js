/**
 * Schémas OpenAPI de la ressource fournir (table de liaison parcelle / environnement).
 * Source de vérité des champs : db/schema.sql (table `fournir`).
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Fournir:
 *       type: object
 *       description: >
 *         Relation entre une parcelle et un environnement, avec la distance qui les
 *         sépare. La clé primaire est composite : (`numero_parcelle`, `numero_environnement`).
 *         La suppression d'une parcelle ou d'un environnement supprime automatiquement
 *         la relation (ON DELETE CASCADE).
 *       required:
 *         - numero_parcelle
 *         - numero_environnement
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           maxLength: 30
 *           description: Identifiant de la parcelle concernée (clé étrangère vers `parcelle`).
 *           example: PARC-TEST-001
 *         numero_environnement:
 *           type: integer
 *           description: Identifiant de l'environnement concerné (clé étrangère vers `environnement`).
 *           example: 1
 *         distance_fournir:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Distance entre la parcelle et l'environnement (en mètres).
 *           example: 15.5
 *
 *     FournirCreate:
 *       type: object
 *       description: >
 *         Charge utile de création d'une relation parcelle / environnement.
 *         La parcelle et l'environnement doivent tous les deux exister, sinon la requête
 *         échoue avec le code 404 (`parcelle not found` ou `environnement not found`).
 *         `distance_fournir` est facultatif et vaut `null` par défaut.
 *       required:
 *         - numero_parcelle
 *         - numero_environnement
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           maxLength: 30
 *           description: Identifiant de la parcelle à relier (doit exister).
 *           example: PARC-TEST-001
 *         numero_environnement:
 *           type: integer
 *           description: Identifiant de l'environnement à relier (doit exister).
 *           example: 1
 *         distance_fournir:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Distance entre la parcelle et l'environnement (en mètres).
 *           example: 15.5
 *       example:
 *         numero_parcelle: PARC-TEST-001
 *         numero_environnement: 1
 *         distance_fournir: 15.5
 *
 *     FournirUpdate:
 *       type: object
 *       description: >
 *         Charge utile de mise à jour d'une relation parcelle / environnement.
 *         Seule `distance_fournir` peut être modifiée et elle est obligatoire :
 *         son absence provoque une erreur 400 `distance_fournir is required`.
 *       required:
 *         - distance_fournir
 *       properties:
 *         distance_fournir:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Nouvelle distance entre la parcelle et l'environnement (en mètres).
 *           example: 20
 *       example:
 *         distance_fournir: 20
 */
