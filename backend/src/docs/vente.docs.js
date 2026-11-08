/**
 * Annotations OpenAPI des endpoints /api/vente.
 *
 * Le depot cree un dossier de vente sans parcelle : le vendeur declare le
 * terrain, l'administrateur examine le dossier et affecte un geometre, puis
 * la parcelle est renseignee et rattachee au dossier.
 */

/**
 * @openapi
 * /api/vente/preview:
 *   post:
 *     tags: [Vente]
 *     summary: Analyser un document terrain (ancien flux)
 *     description: |
 *       Lit le fichier en memoire (aucun stockage) et renvoie les parcelles qu'il contient.
 *       Formats acceptes : `.geojson`, `.json`, `.js` (qgis2web), `.zip`, `.rar`.
 *
 *       Cet endpoint servait a l'import direct du leve. Le formulaire `/vendre`
 *       actuel ne l'utilise plus : le geometre renseigne la parcelle apres
 *       affectation du dossier.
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
 *
 *       Un dossier sans parcelle renvoie `numero_parcelle: null` et `parcelle: null`.
 *     operationId: getAllVentes
 *     parameters:
 *       - in: query
 *         name: statut
 *         required: false
 *         description: Code du statut de vente.
 *         schema:
 *           type: string
 *           enum:
 *             - en_attente
 *             - en_examen
 *             - geometre_assigne
 *             - geometre_soumis
 *             - approuvee
 *             - refusee
 *             - terminee
 *             - conclue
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
 *                   numero_parcelle: null
 *                   numero_compte: 22dffaf2-1c7c-44ef-aeef-32f2fa9f8748
 *                   statut:
 *                     code: en_attente
 *                     libelle: En attente
 *                     couleur: '#b45309'
 *                   vendeur:
 *                     cin: '101000123456'
 *                     qualite: proprietaire
 *                   localisation:
 *                     region:
 *                       code: MG11
 *                       nom: Analamanga
 *                     commune:
 *                       code: MG11107019
 *                       nom: Antananarivo Atsimondrano
 *                     fokontany:
 *                       code: MG11107019004
 *                       nom: Antanety II
 *                     lieu_dit: Ambohimanga
 *                   declaration:
 *                     prix: 35000000
 *                     superficie_declaree: 1500
 *                     litige: false
 *                     statut_foncier: titre_immacule
 *                     duplicata_titre: false
 *                   created_at_vente: '2026-11-05T09:30:00.000Z'
 *                   parcelle: null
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
 *     summary: Deposer un dossier de vente
 *     description: |
 *       Cree un **dossier de vente** au statut `en_attente`, **sans parcelle**.
 *
 *       Le vendeur declare son identite, la localisation du terrain, le prix,
 *       la surface, le statut foncier et les trois engagements. Il joint les
 *       quatre pieces obligatoires, plus la copie du certificat foncier si le
 *       terrain est un duplicata de titre.
 *
 *       Ensuite, l'administrateur examine le dossier (`en_examen`), affecte un
 *       geometre (`geometre_assigne`), recoit le leve (`geometre_soumis`) puis
 *       approuve ou refuse le dossier avec un commentaire.
 *
 *       Le compte vendeur est celui du jeton JWT (`Authorization: Bearer`).
 *       En l'absence de compte authentifie, le backend retombe sur
 *       `VENTE_DEFAULT_SELLER_TELEPHONE` (`0344980505` par defaut).
 *
 *       En cas d'erreur, la transaction est annulee et les fichiers deja ecrits
 *       sont supprimes.
 *     operationId: createVente
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/VenteCreateRequest'
 *           encoding:
 *             document_notoriete:
 *               contentType: application/octet-stream
 *             document_certificatSituationJuridique:
 *               contentType: application/octet-stream
 *             document_planTopographique:
 *               contentType: application/octet-stream
 *             document_photoTerrain:
 *               contentType: application/octet-stream
 *             document_copieCertificatFoncier:
 *               contentType: application/octet-stream
 *     responses:
 *       '201':
 *         description: Dossier de vente cree, sans parcelle.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenteEnvelope'
 *             example:
 *               message: vente created successfully
 *               data:
 *                 numero_vente: 12
 *                 numero_parcelle: null
 *                 numero_compte: 22dffaf2-1c7c-44ef-aeef-32f2fa9f8748
 *                 statut:
 *                   code: en_attente
 *                   libelle: En attente
 *                   couleur: '#b45309'
 *                 vendeur:
 *                   cin: '101000123456'
 *                   qualite: proprietaire
 *                 localisation:
 *                   region:
 *                     code: MG11
 *                     nom: Analamanga
 *                   commune:
 *                     code: MG11107019
 *                     nom: Antananarivo Atsimondrano
 *                   fokontany:
 *                     code: MG11107019004
 *                     nom: Antanety II
 *                   lieu_dit: Ambohimanga
 *                 declaration:
 *                   prix: 35000000
 *                   superficie_declaree: 1500
 *                   litige: false
 *                   statut_foncier: titre_immacule
 *                   duplicata_titre: false
 *                 engagements:
 *                   honneur: true
 *                   verification: true
 *                   presence: true
 *                 geometre: null
 *                 commentaire_admin: null
 *                 created_at_vente: '2026-11-05T09:30:00.000Z'
 *                 updated_at_vente: '2026-11-05T09:30:00.000Z'
 *                 parcelle: null
 *                 documents:
 *                   - type_document: notoriete
 *                     nom_original_document: notoriete.pdf
 *                     mime_document: application/pdf
 *                     taille_document: 245760
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/notoriete
 *                   - type_document: certificat_situation_juridique
 *                     nom_original_document: certificat.pdf
 *                     mime_document: application/pdf
 *                     taille_document: 184320
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/certificat_situation_juridique
 *                   - type_document: plan_topographique
 *                     nom_original_document: plan.pdf
 *                     mime_document: application/pdf
 *                     taille_document: 178176
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/plan_topographique
 *                   - type_document: photo_terrain
 *                     nom_original_document: terrain.jpg
 *                     mime_document: image/jpeg
 *                     taille_document: 204800
 *                     created_at_document: '2026-11-05T09:30:00.000Z'
 *                     url: /api/vente/12/documents/photo_terrain
 *       '400':
 *         description: |
 *           Piece obligatoire absente, CIN invalide, region/commune/fokontany
 *           inconnus ou incoherents, prix invalide, statut foncier inconnu,
 *           duplicata sans copie du certificat, ou engagement non accepte.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: La piece "acte de notoriete" est requise.
 *       '409':
 *         description: Conflit d'unicite en base.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Un conflit d'unicite empeche l'enregistrement du dossier.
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
 * /api/vente/geometres:
 *   get:
 *     tags: [Vente]
 *     summary: Lister les geometres disponibles
 *     description: Reserve aux administrateurs. Les comptes verifies sont listes en premier.
 *     operationId: listVenteGeometres
 *     responses:
 *       '200':
 *         description: Comptes de role `GEOM`.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: geometres fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/VenteGeometreOption'
 *       '403':
 *         description: Compte non administrateur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/vente/{id}/geometre:
 *   patch:
 *     tags: [Vente]
 *     summary: Affecter un geometre a un dossier
 *     description: |
 *       Reserve aux administrateurs. Le dossier passe en `geometre_assigne`.
 *       L'affectation reste possible tant que le dossier n'a pas ete approuve,
 *       refuse ou conclu.
 *     operationId: assignVenteGeometre
 *     parameters:
 *       - $ref: '#/components/parameters/VenteId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VenteGeometreAssignRequest'
 *     responses:
 *       '200':
 *         description: Dossier mis a jour avec le geometre affecte.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VenteEnvelope'
 *       '400':
 *         description: Identifiant de vente ou de geometre invalide.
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
 *       '404':
 *         description: Dossier ou geometre introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Le dossier est deja approuve, refuse ou conclu.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */

/**
 * @openapi
 * /api/vente/{id}:
 *   get:
 *     tags: [Vente]
 *     summary: Consulter un dossier de vente
 *     description: |
 *       Renvoie le dossier, ses declarations et ses documents. `parcelle` vaut
 *       `null` tant que le geometre n'a pas renseigne la parcelle.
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
 *                 numero_parcelle: null
 *                 numero_compte: 22dffaf2-1c7c-44ef-aeef-32f2fa9f8748
 *                 statut:
 *                   code: en_attente
 *                   libelle: En attente
 *                   couleur: '#b45309'
 *                 vendeur:
 *                   cin: '101000123456'
 *                   qualite: proprietaire
 *                 localisation:
 *                   region:
 *                     code: MG11
 *                     nom: Analamanga
 *                   commune:
 *                     code: MG11107019
 *                     nom: Antananarivo Atsimondrano
 *                   fokontany:
 *                     code: MG11107019004
 *                     nom: Antanety II
 *                   lieu_dit: Ambohimanga
 *                 declaration:
 *                   prix: 35000000
 *                   superficie_declaree: 1500
 *                   litige: false
 *                   statut_foncier: titre_immacule
 *                   duplicata_titre: false
 *                 engagements:
 *                   honneur: true
 *                   verification: true
 *                   presence: true
 *                 geometre: null
 *                 commentaire_admin: null
 *                 created_at_vente: '2026-11-05T09:30:00.000Z'
 *                 updated_at_vente: '2026-11-05T09:30:00.000Z'
 *                 parcelle: null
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
