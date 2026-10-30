/**
 * Schémas OpenAPI de la ressource statut.
 * Source de vérité des champs : db/schema.sql (table `statut`).
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Statut:
 *       type: object
 *       description: >
 *         Statut de commercialisation d'une parcelle (disponible, réservé, vendu, ...).
 *         Les trois statuts de base sont pré-insérés par le schéma de la base :
 *         `disponible` (#2e9e5b), `reserve` (#e8a317) et `vendu` (#c0392b).
 *       required:
 *         - code_statut
 *         - libelle_statut
 *         - couleur_statut
 *       properties:
 *         code_statut:
 *           type: string
 *           maxLength: 20
 *           description: Code technique du statut (clé primaire, non modifiable).
 *           example: disponible
 *         libelle_statut:
 *           type: string
 *           maxLength: 50
 *           description: Libellé lisible du statut.
 *           example: Disponible
 *         couleur_statut:
 *           type: string
 *           pattern: '^#[0-9A-Fa-f]{6}$'
 *           description: Couleur d'affichage du statut au format hexadécimal #RRGGBB.
 *           example: '#2e9e5b'
 *
 *     StatutCreate:
 *       type: object
 *       description: Charge utile de création d'un statut. Tous les champs sont obligatoires.
 *       required:
 *         - code_statut
 *         - libelle_statut
 *         - couleur_statut
 *       properties:
 *         code_statut:
 *           type: string
 *           maxLength: 20
 *           description: Code technique du statut (clé primaire, unique).
 *           example: en_negociation
 *         libelle_statut:
 *           type: string
 *           maxLength: 50
 *           description: Libellé lisible du statut.
 *           example: En négociation
 *         couleur_statut:
 *           type: string
 *           pattern: '^#[0-9A-Fa-f]{6}$'
 *           description: Couleur d'affichage du statut au format hexadécimal #RRGGBB.
 *           example: '#1f6feb'
 *       example:
 *         code_statut: en_negociation
 *         libelle_statut: En négociation
 *         couleur_statut: '#1f6feb'
 *
 *     StatutUpdate:
 *       type: object
 *       description: >
 *         Charge utile de mise à jour partielle d'un statut. Seuls `libelle_statut` et
 *         `couleur_statut` sont modifiables : `code_statut` (clé primaire) ne peut pas
 *         être changé, il est uniquement utilisé dans l'URL.
 *       properties:
 *         libelle_statut:
 *           type: string
 *           maxLength: 50
 *           description: Nouveau libellé lisible du statut.
 *           example: Réservé
 *         couleur_statut:
 *           type: string
 *           pattern: '^#[0-9A-Fa-f]{6}$'
 *           description: Nouvelle couleur d'affichage au format hexadécimal #RRGGBB.
 *           example: '#e8a317'
 *       example:
 *         libelle_statut: Réservé
 *         couleur_statut: '#e8a317'
 */
