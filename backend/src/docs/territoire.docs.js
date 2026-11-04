/**
 * Annotations OpenAPI des endpoints /api/territoire.
 */

/**
 * @openapi
 * /api/territoire/regions:
 *   get:
 *     tags: [Territoire]
 *     summary: Lister les régions
 *     description: |
 *       Renvoie les régions disponibles pour les filtres de la liste des parcelles,
 *       triées par nom.
 *     operationId: getTerritoireRegions
 *     responses:
 *       '200':
 *         description: Régions récupérées.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: territories fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TerritoireArea'
 *             example:
 *               message: territories fetched successfully
 *               data:
 *                 - code: MG11
 *                   name: Analamanga
 *                 - code: MG13
 *                   name: Itasy
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/territoire/communes:
 *   get:
 *     tags: [Territoire]
 *     summary: Lister les communes
 *     description: |
 *       Renvoie les communes triées par nom. `regionCode` restreint la liste à une
 *       région quand il est fourni.
 *     operationId: getTerritoireCommunes
 *     parameters:
 *       - in: query
 *         name: regionCode
 *         required: false
 *         description: Code de région (`MG11`).
 *         schema:
 *           type: string
 *           example: MG11
 *     responses:
 *       '200':
 *         description: Communes récupérées.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: territories fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TerritoireArea'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 * /api/territoire/fokontany:
 *   get:
 *     tags: [Territoire]
 *     summary: Lister les fokontany
 *     description: |
 *       Renvoie les fokontany triés par nom. `regionCode` et `communeCode` restreignent
 *       la liste quand ils sont fournis.
 *     operationId: getTerritoireFokontany
 *     parameters:
 *       - in: query
 *         name: regionCode
 *         required: false
 *         description: Code de région (`MG11`).
 *         schema:
 *           type: string
 *           example: MG11
 *       - in: query
 *         name: communeCode
 *         required: false
 *         description: Code de commune (`MG11122001`).
 *         schema:
 *           type: string
 *           example: MG11122001
 *     responses:
 *       '200':
 *         description: Fokontany récupérés.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: territories fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TerritoireArea'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
