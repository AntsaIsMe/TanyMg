/**
 * Annotations OpenAPI des rendez-vous.
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     RendezVousAdmin:
 *       type: object
 *       properties:
 *         numero_rdv:
 *           type: integer
 *           example: 7
 *         numero_demande:
 *           type: integer
 *           example: 12
 *         code_demande:
 *           type: string
 *           example: DEM-2026-000012
 *         type_demande:
 *           type: string
 *           enum: [visite, achat]
 *         numero_parcelle:
 *           type: string
 *           example: PARC-VONTO-002
 *         numero_acheteur:
 *           type: string
 *           format: uuid
 *         numero_vendeur:
 *           type: string
 *           format: uuid
 *         acheteur_nom_compte:
 *           type: string
 *           example: Acheteur Test
 *         vendeur_nom_compte:
 *           type: string
 *           example: Vendeur Test
 *         debut_rdv:
 *           type: string
 *           format: date-time
 *         fin_rdv:
 *           type: string
 *           format: date-time
 *         journee_entiere:
 *           type: boolean
 *         point_rdv:
 *           type: string
 *           nullable: true
 *         statut_rdv:
 *           type: string
 *           enum: [planifie, effectue, annule, absent]
 *         created_at_rdv:
 *           type: string
 *           format: date-time
 *         updated_at_rdv:
 *           type: string
 *           format: date-time
 *     RendezVousUpdateRequest:
 *       type: object
 *       properties:
 *         debut_rdv:
 *           type: string
 *           format: date-time
 *         fin_rdv:
 *           type: string
 *           format: date-time
 *         journee_entiere:
 *           type: boolean
 *         point_rdv:
 *           type: string
 *           maxLength: 500
 *           nullable: true
 *         statut_rdv:
 *           type: string
 *           enum: [planifie, effectue, annule, absent]
 */

/**
 * @openapi
 * /api/rendezvous:
 *   get:
 *     tags: [RendezVous]
 *     summary: Lister les rendez-vous
 *     description: Reserve a l'administration.
 *     operationId: listRendezVous
 *     parameters:
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [planifie, effectue, annule, absent]
 *     responses:
 *       '200':
 *         description: Rendez-vous du plus recent au plus ancien.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/RendezVousAdmin'
 *       '400':
 *         description: Statut inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '403':
 *         description: Compte non administrateur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/rendezvous/{id}:
 *   get:
 *     tags: [RendezVous]
 *     summary: Consulter un rendez-vous
 *     operationId: getRendezVous
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Detail du rendez-vous.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/RendezVousAdmin'
 *       '404':
 *         description: Rendez-vous introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   patch:
 *     tags: [RendezVous]
 *     summary: Modifier un rendez-vous
 *     description: Permet de changer les horaires, le point, le statut ou la journee entiere.
 *     operationId: updateRendezVous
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
 *             $ref: '#/components/schemas/RendezVousUpdateRequest'
 *     responses:
 *       '200':
 *         description: Rendez-vous mis a jour.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/RendezVousAdmin'
 *       '400':
 *         description: Horaires ou statut invalides.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '404':
 *         description: Rendez-vous introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
