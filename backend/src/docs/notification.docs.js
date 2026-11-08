/**
 * Annotations OpenAPI des notifications.
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         numero_notification:
 *           type: integer
 *           example: 15
 *         numero_demande:
 *           type: integer
 *           nullable: true
 *           example: 12
 *         code_demande:
 *           type: string
 *           nullable: true
 *           example: DEM-2026-000012
 *         numero_vente:
 *           type: integer
 *           nullable: true
 *           example: 12
 *           description: Dossier de vente lie a la notification.
 *         canal_notification:
 *           type: string
 *           enum: [app, sms, whatsapp]
 *           example: app
 *         type_notification:
 *           type: string
 *           example: NOUVELLE_DEMANDE
 *         message_notification:
 *           type: string
 *           example: Une personne souhaite visiter votre terrain. Ouvrez la plateforme pour repondre.
 *         envoye_at:
 *           type: string
 *           format: date-time
 *         lu_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 */

/**
 * @openapi
 * /api/notification:
 *   get:
 *     tags: [Notification]
 *     summary: Lister ses notifications
 *     description: Notifications du compte connecte, les non lues en premier.
 *     operationId: listNotifications
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *       - in: query
 *         name: unread
 *         schema:
 *           type: string
 *           enum: ['1', 'true']
 *         description: Ne renvoyer que les notifications non lues.
 *     responses:
 *       '200':
 *         description: Notifications et compteur de non-lues.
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
 *                     $ref: '#/components/schemas/Notification'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     unread:
 *                       type: integer
 *                       example: 3
 *       '400':
 *         description: Parametre limit invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/notification/{id}:
 *   patch:
 *     tags: [Notification]
 *     summary: Marquer une notification comme lue
 *     operationId: marquerNotificationLue
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identifiant de la notification.
 *     responses:
 *       '200':
 *         description: Notification mise a jour.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       '404':
 *         description: Notification introuvable pour ce compte.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
