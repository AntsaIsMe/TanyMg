/**
 * Schémas OpenAPI de la ressource environnement.
 * Source de vérité des champs : db/schema.sql (table `environnement`).
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Environnement:
 *       type: object
 *       description: >
 *         Élément de l'environnement géographique d'une parcelle (réseau ou risque).
 *         Un environnement est relié aux parcelles via la table de liaison `fournir`,
 *         qui porte la distance entre la parcelle et cet environnement.
 *       required:
 *         - numero_environnement
 *         - nom_environnement
 *         - categorie_environnement
 *         - type_environnement
 *       properties:
 *         numero_environnement:
 *           type: integer
 *           readOnly: true
 *           description: Identifiant technique auto-incrémenté (clé primaire).
 *           example: 1
 *         nom_environnement:
 *           type: string
 *           maxLength: 150
 *           description: Nom de l'environnement (unique dans la base).
 *           example: Route principale
 *         categorie_environnement:
 *           type: string
 *           enum:
 *             - reseau
 *             - risque
 *           description: Catégorie de l'environnement (réseau ou risque).
 *           example: reseau
 *         type_environnement:
 *           type: string
 *           enum:
 *             - route
 *             - eau
 *             - electricite
 *             - inondation
 *             - erosion
 *           description: Type précis de l'environnement.
 *           example: route
 *         niveau_environnement:
 *           type: string
 *           nullable: true
 *           enum:
 *             - faible
 *             - moyen
 *             - eleve
 *           description: Niveau d'intensité ou de vulnérabilité (facultatif).
 *           example: faible
 *
 *     EnvironnementCreate:
 *       type: object
 *       description: >
 *         Charge utile de création d'un environnement. `numero_environnement` est
 *         généré par la base et ne doit pas être envoyé ; `niveau_environnement`
 *         est facultatif et vaut `null` par défaut.
 *       required:
 *         - nom_environnement
 *         - categorie_environnement
 *         - type_environnement
 *       properties:
 *         nom_environnement:
 *           type: string
 *           maxLength: 150
 *           description: Nom de l'environnement (unique dans la base).
 *           example: Route principale
 *         categorie_environnement:
 *           type: string
 *           enum:
 *             - reseau
 *             - risque
 *           description: Catégorie de l'environnement (réseau ou risque).
 *           example: reseau
 *         type_environnement:
 *           type: string
 *           enum:
 *             - route
 *             - eau
 *             - electricite
 *             - inondation
 *             - erosion
 *           description: Type précis de l'environnement.
 *           example: route
 *         niveau_environnement:
 *           type: string
 *           nullable: true
 *           enum:
 *             - faible
 *             - moyen
 *             - eleve
 *           description: Niveau d'intensité ou de vulnérabilité (facultatif).
 *           example: faible
 *       example:
 *         nom_environnement: Route principale
 *         categorie_environnement: reseau
 *         type_environnement: route
 *         niveau_environnement: faible
 *
 *     EnvironnementUpdate:
 *       type: object
 *       description: >
 *         Charge utile de mise à jour partielle d'un environnement. Tous les champs
 *         sont optionnels ; le contrôleur applique un `COALESCE` côté SQL, donc un champ
 *         absent ou `null` conserve sa valeur actuelle. Un corps vide laisse la ligne
 *         inchangée et renvoie quand même 200 si l'environnement existe.
 *         `numero_environnement` n'est pas modifiable.
 *       properties:
 *         nom_environnement:
 *           type: string
 *           maxLength: 150
 *           description: Nouveau nom de l'environnement (unique dans la base).
 *           example: Route secondaire
 *         categorie_environnement:
 *           type: string
 *           enum:
 *             - reseau
 *             - risque
 *           description: Catégorie de l'environnement.
 *           example: risque
 *         type_environnement:
 *           type: string
 *           enum:
 *             - route
 *             - eau
 *             - electricite
 *             - inondation
 *             - erosion
 *           description: Type précis de l'environnement.
 *           example: inondation
 *         niveau_environnement:
 *           type: string
 *           nullable: true
 *           enum:
 *             - faible
 *             - moyen
 *             - eleve
 *           description: Niveau d'intensité ou de vulnérabilité.
 *           example: moyen
 *       example:
 *         niveau_environnement: moyen
 */
