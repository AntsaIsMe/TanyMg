/**
 * Annotations OpenAPI de l'historique des transactions.
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Transaction:
 *       type: object
 *       properties:
 *         numero_transaction:
 *           type: integer
 *           example: 3
 *         code_transaction:
 *           type: string
 *           example: TRX-2026-000003
 *         numero_parcelle:
 *           type: string
 *           example: PARC-VONTO-002
 *         numero_demande:
 *           type: integer
 *           example: 12
 *         code_demande:
 *           type: string
 *           example: DEM-2026-000012
 *         type_demande:
 *           type: string
 *           enum: [visite, achat]
 *         prix_convenu:
 *           type: string
 *           example: "25000000000"
 *         date_transaction:
 *           type: string
 *           format: date-time
 *         parcelle_code_statut:
 *           type: string
 *           example: indisponible
 *         superficie_calculee_parcelle:
 *           type: string
 *           nullable: true
 *         acheteur_nom_compte:
 *           type: string
 *           example: Acheteur Test
 *         vendeur_nom_compte:
 *           type: string
 *           example: Vendeur Test
 */

/**
 * @openapi
 * /api/transaction:
 *   get:
 *     tags: [Transaction]
 *     summary: Lister les transactions
 *     description: Reserve a l'administration.
 *     operationId: listTransactions
 *     responses:
 *       '200':
 *         description: Transactions de la plus recente a la plus ancienne.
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
 *                     $ref: '#/components/schemas/Transaction'
 *       '403':
 *         description: Compte non administrateur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/transaction/{id}:
 *   get:
 *     tags: [Transaction]
 *     summary: Consulter une transaction
 *     operationId: getTransaction
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Detail de la transaction.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Transaction'
 *       '404':
 *         description: Transaction introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
