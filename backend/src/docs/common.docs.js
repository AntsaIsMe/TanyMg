/**
 * Composants OpenAPI communs et endpoint système.
 * Source de vérité des champs : db/schema.sql.
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Error:
 *       type: object
 *       description: >
 *         Réponse d'erreur standard de l'API. Le corps contient toujours une clé
 *         unique `error` avec un message technique en anglais (les erreurs internes
 *         renvoient exactement `internal server error`).
 *       required:
 *         - error
 *       properties:
 *         error:
 *           type: string
 *           description: Message décrivant l'erreur rencontrée.
 *           example: parcelle not found
 *
 *     MessageEnvelope:
 *       type: object
 *       description: >
 *         Enveloppe de réponse utilisée par toutes les opérations réussies.
 *         La clé `data` contient la ressource ou la liste de ressources concernée
 *         et son type varie selon l'endpoint.
 *       required:
 *         - message
 *       properties:
 *         message:
 *           type: string
 *           description: Message de confirmation renvoyé par le contrôleur.
 *           example: parcelle created successfully
 *         data:
 *           type: object
 *           description: Charge utile de la réponse (objet ou tableau selon l'endpoint).
 *           example:
 *             numero_parcelle: PARC-TEST-001
 *
 *     GeometrieMultiPolygon:
 *       type: object
 *       description: >
 *         Géométrie GeoJSON de type `MultiPolygon` en WGS 84 (SRID 4326).
 *         Le type est obligatoire et doit valoir `MultiPolygon` : tout autre type
 *         géométrique est rejeté par le contrôleur avec un code HTTP 400.
 *         Le premier anneau de chaque polygone est l'anneau extérieur, les suivants
 *         sont des trous. Chaque position est une paire `[longitude, latitude]`.
 *       required:
 *         - type
 *         - coordinates
 *       properties:
 *         type:
 *           type: string
 *           enum:
 *             - MultiPolygon
 *           description: Type de géométrie GeoJSON, toujours `MultiPolygon`.
 *           example: MultiPolygon
 *         coordinates:
 *           type: array
 *           description: >
 *             Tableau de polygones. Chaque polygone est un tableau d'anneaux,
 *             chaque anneau étant une liste de positions `[longitude, latitude]`
 *             fermée (première position = dernière position).
 *           example:
 *             - - - - 156.81905305195664
 *                   - -46.79850392644605
 *                 - - 156.8184265171391
 *                   - -46.798284451350135
 *                 - - 156.81809951568508
 *                   - -46.79752119158374
 *                 - - 156.81923548842636
 *                   - -46.79759250928253
 *                 - - 156.8197905230282
 *                   - -46.79817308280036
 *                 - - 156.81905305195664
 *                   - -46.79850392644605
 *
 * /:
 *   get:
 *     tags:
 *       - Système
 *     summary: Vérification de disponibilité du backend
 *     description: >
 *       Endpoint racine du serveur Express (hors du préfixe `/api`).
 *       Il renvoie un message statique confirmant que le backend Node.js est démarré.
 *       Il ne vérifie pas la connexion à la base PostgreSQL/PostGIS.
 *     operationId: getRoot
 *     responses:
 *       '200':
 *         description: Le backend répond correctement.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   description: Message statique de disponibilité.
 *                   example: Votre backend Node.js + PostgreSQL/PostGIS est sécurisé et opérationnel !
 */
