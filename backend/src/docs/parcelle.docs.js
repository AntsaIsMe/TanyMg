/**
 * Schémas OpenAPI de la ressource parcelle.
 * Source de vérité des champs : db/schema.sql (table `parcelle`).
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Parcelle:
 *       type: object
 *       description: >
 *         Parcelle foncière géoréférencée. La géométrie est stockée en PostGIS
 *         (`geometry(MultiPolygon, 4326)`) et exposée en GeoJSON par l'API.
 *         La superficie calculée est alimentée automatiquement par un trigger
 *         PostgreSQL (projection EPSG:29702), elle n'est jamais fournie par le client.
 *       required:
 *         - numero_parcelle
 *         - geom_parcelle
 *         - statut_juridique_parcelle
 *         - methode_leve_parcelle
 *         - code_statut
 *         - numero_compte
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           maxLength: 30
 *           description: Identifiant métier de la parcelle (clé primaire).
 *           example: PARC-TEST-001
 *         geom_parcelle:
 *           $ref: '#/components/schemas/GeometrieMultiPolygon'
 *         superficie_calculee_parcelle:
 *           type: number
 *           readOnly: true
 *           nullable: true
 *           description: >
 *             Superficie calculée automatiquement par la base (mètres carrés,
 *             projection EPSG:29702, arrondie à 2 décimales). Champ en lecture seule.
 *           example: 1500.42
 *         superficie_declaree_parcelle:
 *           type: number
 *           nullable: true
 *           description: Superficie déclarée par le propriétaire (mètres carrés).
 *           example: 1500
 *         prix_parcelle:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Prix de la parcelle (unités monétaires, valeur positive ou nulle).
 *           example: 25000000
 *         statut_juridique_parcelle:
 *           type: string
 *           enum:
 *             - titre
 *             - certificat_foncier
 *             - non_titre
 *           description: Statut juridique du foncier.
 *           example: titre
 *         reference_titre_parcelle:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *           description: Référence du titre ou du certificat foncier, si elle existe.
 *           example: TIT-001
 *         methode_leve_parcelle:
 *           type: string
 *           enum:
 *             - gnss
 *             - digitalisation
 *             - plan_existant
 *           description: Méthode utilisée pour le levé topographique.
 *           example: gnss
 *         precision_cm_parcelle:
 *           type: integer
 *           minimum: 0
 *           nullable: true
 *           description: Précision du levé exprimée en centimètres.
 *           example: 5
 *         date_leve_parcelle:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Date à laquelle le levé a été réalisé (AAAA-MM-JJ).
 *           example: '2026-01-01'
 *         litige_parcelle:
 *           type: boolean
 *           default: false
 *           description: Indique si la parcelle fait l'objet d'un litige foncier.
 *           example: false
 *         score_securite_parcelle:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *           nullable: true
 *           description: Score de sécurité foncière de 0 à 100.
 *           example: 85
 *         created_at_parcelle:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           description: Date et heure de création de l'enregistrement.
 *           example: '2026-01-01T08:00:00.000Z'
 *         updated_at_parcelle:
 *           type: string
 *           format: date-time
 *           readOnly: true
 *           description: Date et heure de la dernière modification (mise à jour par trigger).
 *           example: '2026-01-01T08:00:00.000Z'
 *         code_statut:
 *           type: string
 *           maxLength: 20
 *           default: disponible
 *           description: Code du statut de commercialisation (référence table `statut`).
 *           example: disponible
 *         numero_compte:
 *           type: integer
 *           description: Numéro du compte propriétaire (référence table `compte`).
 *           example: 1
 *
 *     ParcelleCreate:
 *       type: object
 *       description: >
 *         Charge utile de création d'une parcelle. Le contrôleur accepte aussi
 *         `geometry` comme alias de `geom_parcelle` (les deux sont acceptés, `geom_parcelle`
 *         est prioritaire). La géométrie DOIT être de type `MultiPolygon`, sinon la
 *         requête est rejetée avec le code HTTP 400 et le message
 *         `geometry type must be MultiPolygon`. `superficie_calculee_parcelle` et les
 *         horodatages sont calculés par la base et ne doivent pas être envoyés.
 *       required:
 *         - numero_parcelle
 *         - geom_parcelle
 *         - statut_juridique_parcelle
 *         - methode_leve_parcelle
 *         - code_statut
 *         - numero_compte
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           maxLength: 30
 *           description: Identifiant métier de la parcelle (clé primaire, unique).
 *           example: PARC-TEST-002
 *         geom_parcelle:
 *           $ref: '#/components/schemas/GeometrieMultiPolygon'
 *         geometry:
 *           $ref: '#/components/schemas/GeometrieMultiPolygon'
 *           description: >
 *             Alias accepté par le contrôleur pour `geom_parcelle`.
 *             Utilisé uniquement si `geom_parcelle` est absent.
 *         superficie_declaree_parcelle:
 *           type: number
 *           nullable: true
 *           description: Superficie déclarée par le propriétaire (mètres carrés).
 *           example: 1500
 *         prix_parcelle:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Prix de la parcelle (valeur positive ou nulle).
 *           example: 25000000
 *         statut_juridique_parcelle:
 *           type: string
 *           enum:
 *             - titre
 *             - certificat_foncier
 *             - non_titre
 *           description: Statut juridique du foncier.
 *           example: titre
 *         reference_titre_parcelle:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *           description: Référence du titre ou du certificat foncier.
 *           example: TIT-001
 *         methode_leve_parcelle:
 *           type: string
 *           enum:
 *             - gnss
 *             - digitalisation
 *             - plan_existant
 *           description: Méthode utilisée pour le levé topographique.
 *           example: gnss
 *         precision_cm_parcelle:
 *           type: integer
 *           minimum: 0
 *           nullable: true
 *           description: Précision du levé en centimètres.
 *           example: 5
 *         date_leve_parcelle:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Date du levé (AAAA-MM-JJ).
 *           example: '2026-01-01'
 *         litige_parcelle:
 *           type: boolean
 *           default: false
 *           description: Indique l'existence d'un litige foncier (faux par défaut).
 *           example: false
 *         score_securite_parcelle:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *           nullable: true
 *           description: Score de sécurité foncière de 0 à 100.
 *           example: 85
 *         code_statut:
 *           type: string
 *           maxLength: 20
 *           description: Code du statut de commercialisation (doit exister dans `statut`).
 *           example: disponible
 *         numero_compte:
 *           type: integer
 *           description: Numéro du compte propriétaire (doit exister dans `compte`).
 *           example: 1
 *       example:
 *         numero_parcelle: PARC-TEST-002
 *         geom_parcelle:
 *           type: MultiPolygon
 *           coordinates:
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
 *         superficie_declaree_parcelle: 1500
 *         prix_parcelle: 25000000
 *         statut_juridique_parcelle: titre
 *         reference_titre_parcelle: TIT-002
 *         methode_leve_parcelle: gnss
 *         precision_cm_parcelle: 5
 *         date_leve_parcelle: '2026-01-01'
 *         litige_parcelle: false
 *         score_securite_parcelle: 85
 *         code_statut: disponible
 *         numero_compte: 1
 *
 *     ParcelleUpdate:
 *       type: object
 *       description: >
 *         Charge utile de mise à jour partielle d'une parcelle : tous les champs sont
 *         optionnels et seuls les champs présents dans le corps de la requête sont
 *         modifiés. Un corps vide (ou ne contenant aucun champ reconnu) est rejeté
 *         avec le code HTTP 400 et le message `no fields to update`.
 *         `geometry` est accepté comme alias de `geom_parcelle` (le type `MultiPolygon`
 *         reste obligatoire, sinon 400). `numero_parcelle` n'est pas modifiable,
 *         `superficie_calculee_parcelle` et `updated_at_parcelle` sont recalculés par la base.
 *       properties:
 *         geom_parcelle:
 *           $ref: '#/components/schemas/GeometrieMultiPolygon'
 *         geometry:
 *           $ref: '#/components/schemas/GeometrieMultiPolygon'
 *           description: Alias accepté par le contrôleur pour `geom_parcelle`.
 *         superficie_declaree_parcelle:
 *           type: number
 *           nullable: true
 *           description: Superficie déclarée par le propriétaire (mètres carrés).
 *           example: 1600
 *         prix_parcelle:
 *           type: number
 *           minimum: 0
 *           nullable: true
 *           description: Prix de la parcelle (valeur positive ou nulle).
 *           example: 27000000
 *         statut_juridique_parcelle:
 *           type: string
 *           enum:
 *             - titre
 *             - certificat_foncier
 *             - non_titre
 *           description: Statut juridique du foncier.
 *           example: certificat_foncier
 *         reference_titre_parcelle:
 *           type: string
 *           maxLength: 100
 *           nullable: true
 *           description: Référence du titre ou du certificat foncier.
 *           example: CF-002
 *         methode_leve_parcelle:
 *           type: string
 *           enum:
 *             - gnss
 *             - digitalisation
 *             - plan_existant
 *           description: Méthode utilisée pour le levé topographique.
 *           example: digitalisation
 *         precision_cm_parcelle:
 *           type: integer
 *           minimum: 0
 *           nullable: true
 *           description: Précision du levé en centimètres.
 *           example: 10
 *         date_leve_parcelle:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Date du levé (AAAA-MM-JJ).
 *           example: '2026-02-01'
 *         litige_parcelle:
 *           type: boolean
 *           description: Indique l'existence d'un litige foncier.
 *           example: true
 *         score_securite_parcelle:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *           nullable: true
 *           description: Score de sécurité foncière de 0 à 100.
 *           example: 70
 *         code_statut:
 *           type: string
 *           maxLength: 20
 *           description: Code du statut de commercialisation (doit exister dans `statut`).
 *           example: reserve
 *         numero_compte:
 *           type: integer
 *           description: Numéro du compte propriétaire (doit exister dans `compte`).
 *           example: 1
 *       example:
 *         prix_parcelle: 27000000
 *         code_statut: reserve
 *         litige_parcelle: true
 */
