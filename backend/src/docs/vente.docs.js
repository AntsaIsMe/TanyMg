/**
 * Annotations OpenAPI des endpoints /api/vente.
 * Le document terrain est analyse en memoire : seuls les trois documents du
 * dossier sont ecrits sous backend/uploads/ventes/.
 */

/**
 * @openapi
 * /api/vente/preview:
 *   post:
 *     tags: [Vente]
 *     summary: Analyser un document terrain
 *     description: |
 *       Lit le fichier en memoire (aucun stockage) et renvoie les parcelles qu'il contient.
 *       Formats acceptes : `.geojson`, `.json`, `.js` (qgis2web), `.zip`, `.rar`.
 *
 *       Quand le fichier contient plusieurs polygones, l'interface affiche cet apercu et
 *       laisse l'utilisateur choisir la parcelle a deposer. L'index choisi est renvoye
 *       dans `feature_index` lors de la creation.
 *     operationId: previewVenteTerrain
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [document_terrain]
 *             properties:
 *               document_terrain:
 *                 type: string
 *                 format: binary
 *                 description: GeoJSON, JSON, .js qgis2web, ZIP ou RAR (10 Mo maximum).
 *     responses:
 *       '200':
 *         description: Parcelles detectees, avec surface calculee par PostGIS.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TerrainPreviewEnvelope'
 *             example:
 *               message: terrain parsed successfully
 *               data:
 *                 source: Tany.mg/qgis2web/data/Terrain.js
 *                 featureCount: 2
 *                 features:
 *                   - index: 0
 *                     label: Parcelle 1
 *                     geometry:
 *                       type: MultiPolygon
 *                       coordinates:
 *                         - - - [47.5, -18.9]
 *                             - [47.501, -18.9]
 *                             - [47.501, -18.901]
 *                             - [47.5, -18.901]
 *                             - [47.5, -18.9]
 *                     properties:
 *                       Prix: 35000000
 *                       Superficie: 1500
 *                     superficie_calculee: 1487.32
 *                     superficie_declaree: 1500
 *                     prix_suggere: 35000000
 *                     nombre_points: 5
 *       '400':
 *         description: Fichier absent, illisible, sans polygone exploitable, ou CRS non WGS84.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Aucun polygone exploitable dans le fichier.
 *       '413':
 *         description: Fichier trop volumineux (10 Mo maximum par fichier).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Fichier trop volumineux (maximum 10 Mo par fichier).
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/vente:
 *   get:
 *     tags: [Vente]
 *     summary: Lister les dossiers de vente
 *     description: |
 *       Renvoie les dossiers du plus recent au plus ancien.
 *       Aucune pagination n'est appliquee.
 *     operationId: getAllVentes
 *     parameters:
 *       - in: query
 *         name: statut
 *         required: false
 *         description: Code du statut de vente.
 *         schema:
 *           type: string
 *           enum: [en_attente, approuvee, refusee, terminee]
 *     responses:
 *       '200':
 *         description: Liste des dossiers.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenteListEnvelope'
 *             example:
 *               message: ventes fetched successfully
 *               data:
 *                 - numero_vente: 12
 *                   numero_parcelle: PARC-VENTE-001
 *                   numero_compte: 1
 *                   statut:
 *                     code: en_attente
 *                     libelle: En attente
 *                     couleur: '#b45309'
 *                   created_at_vente: '2026-11-05T09:30:00.000Z'
 *                   parcelle:
 *                     numero_parcelle: PARC-VENTE-001
 *                     prix_parcelle: 35000000
 *                     superficie_calculee_parcelle: 1487.32
 *                     superficie_declaree_parcelle: 1500
 *                     code_statut: disponible
 *                     libelle_statut: Disponible
 *                     couleur_statut: '#2e9e5b'
 *       '400':
 *         description: Statut de vente inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Statut de vente inconnu.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 *
 *   post:
 *     tags: [Vente]
 *     summary: Deposer un terrain a la vente
 *     description: |
 *       Cree en une transaction :
 *
 *       - une **parcelle** avec le statut `disponible` et la geometrie choisie ;
 *       - un **dossier de vente** avec le statut `en_attente` ;
 *       - les trois **documents obligatoires** sous `uploads/ventes/`.
 *
 *       Le compte vendeur est celui de `VENTE_DEFAULT_SELLER_TELEPHONE`
 *       (`0344980505` par defaut) tant que l'authentification n'est pas branchee.
 *
 *       La reference de parcelle est generee automatiquement (`PARC-VENTE-001`, ...)
 *       sauf si `reference_parcelle` est fournie. Le document terrain n'est jamais stocke.
 *       En cas d'erreur, la transaction est annulee et les fichiers deja ecrits sont supprimes.
 *     operationId: createVente
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/VenteCreateRequest'
 *           encoding:
 *             document_terrain:
 *               contentType: application/octet-stream
 *             document_notoriete:
 *               contentType: application/octet-stream
 *             cin_recto:
 *               contentType: application/octet-stream
 *             cin_verso:
 *               contentType: application/octet-stream
 *     responses:
 *       '201':
 *         description: Parcelle et dossier de vente crees.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenteEnvelope'
 *             example:
 *               message: vente created successfully
 *               data:
 *                 numero_vente: 12
 *                 numero_parcelle: PARC-VENTE-001
 *                 numero_compte: 1
 *                 statut:
 *                   code: en_attente
 *                   libelle: En attente
 *                   couleur: '#b45309'
 *                 created_at_vente: '2026-11-05T09:30:00.000Z'
 *                 updated_at_vente: '2026-11-05T09:30:00.000Z'
 *                 parcelle:
 *                   numero_parcelle: PARC-VENTE-001
 *                   prix_parcelle: 35000000
 *                   superficie_calculee_parcelle: 1487.32
 *                   superficie_declaree_parcelle: 1500
 *                   statut_juridique_parcelle: non_titre
 *                   reference_titre_parcelle: null
 *                   methode_leve_parcelle: digitalisation
 *                   precision_cm_parcelle: null
 *                   date_leve_parcelle: null
 *                   litige_parcelle: false
 *                   code_statut: disponible
 *                   libelle_statut: Disponible
 *                   couleur_statut: '#2e9e5b'
 *                   geom_parcelle:
 *                     type: MultiPolygon
 *                     coordinates:
 *                       - - - [47.5, -18.9]
 *                           - [47.501, -18.9]
 *                           - [47.501, -18.901]
 *                           - [47.5, -18.901]
 *                           - [47.5, -18.9]
 *                 documents:
 *                   - type_document: notoriete
 *                     nom_original_document: notoriete.pdf
 *                     mime_document: application/pdf
 *                     taille_document: 245760
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/notoriete
 *                   - type_document: cin_recto
 *                     nom_original_document: cin-recto.jpg
 *                     mime_document: image/jpeg
 *                     taille_document: 184320
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/cin_recto
 *                   - type_document: cin_verso
 *                     nom_original_document: cin-verso.jpg
 *                     mime_document: image/jpeg
 *                     taille_document: 178176
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/cin_verso
 *       '400':
 *         description: |
 *           Document terrain ou document obligatoire absent, index de parcelle invalide,
 *           prix manquant, valeur hors enumeration, ou date mal formee.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Les trois documents sont requis : notoriete, CIN recto et CIN verso.
 *       '409':
 *         description: La reference de parcelle personnalisee est deja utilisee.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: La reference PARC-VENTE-001 est deja utilisee.
 *       '413':
 *         description: Fichier trop volumineux (10 Mo maximum par fichier).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Fichier trop volumineux (maximum 10 Mo par fichier).
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/vente/{id}:
 *   get:
 *     tags: [Vente]
 *     summary: Consulter un dossier de vente
 *     operationId: getVente
 *     parameters:
 *       - $ref: '#/components/parameters/VenteId'
 *     responses:
 *       '200':
 *         description: Detail du dossier, de la parcelle et des documents.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenteEnvelope'
 *             example:
 *               message: vente fetched successfully
 *               data:
 *                 numero_vente: 12
 *                 numero_parcelle: PARC-VENTE-001
 *                 numero_compte: 1
 *                 statut:
 *                   code: en_attente
 *                   libelle: En attente
 *                   couleur: '#b45309'
 *                 created_at_vente: '2026-11-05T09:30:00.000Z'
 *                 updated_at_vente: '2026-11-05T09:30:00.000Z'
 *                 parcelle:
 *                   numero_parcelle: PARC-VENTE-001
 *                   prix_parcelle: 35000000
 *                   superficie_calculee_parcelle: 1487.32
 *                   superficie_declaree_parcelle: 1500
 *                   statut_juridique_parcelle: non_titre
 *                   reference_titre_parcelle: null
 *                   methode_leve_parcelle: digitalisation
 *                   precision_cm_parcelle: null
 *                   date_leve_parcelle: null
 *                   litige_parcelle: false
 *                   code_statut: disponible
 *                   libelle_statut: Disponible
 *                   couleur_statut: '#2e9e5b'
 *                   geom_parcelle:
 *                     type: MultiPolygon
 *                     coordinates:
 *                       - - - [47.5, -18.9]
 *                           - [47.501, -18.9]
 *                           - [47.501, -18.901]
 *                           - [47.5, -18.901]
 *                           - [47.5, -18.9]
 *                 documents:
 *                   - type_document: notoriete
 *                     nom_original_document: notoriete.pdf
 *                     mime_document: application/pdf
 *                     taille_document: 245760
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/notoriete
 *       '400':
 *         description: Identifiant invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Identifiant de vente invalide.
 *       '404':
 *         description: Dossier introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: vente not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/vente/{id}/documents/{type}:
 *   get:
 *     tags: [Vente]
 *     summary: Lire un document du dossier
 *     description: |
 *       Sert le document en ligne (`Content-Disposition: inline`) pour l'afficher dans
 *       le navigateur. Le chemin stocke sous `uploads/ventes/` n'est jamais expose.
 *     operationId: getVenteDocument
 *     parameters:
 *       - $ref: '#/components/parameters/VenteId'
 *       - $ref: '#/components/parameters/VenteDocumentType'
 *     responses:
 *       '200':
 *         description: Contenu binaire du document.
 *         content:
 *           image/jpeg:
 *             schema:
 *               type: string
 *               format: binary
 *           image/png:
 *             schema:
 *               type: string
 *               format: binary
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       '400':
 *         description: Type de document inconnu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Type de document inconnu.
 *       '404':
 *         description: Document absent en base ou sur le disque.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: document not found
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
