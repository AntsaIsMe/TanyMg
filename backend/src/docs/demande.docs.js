/**
 * Annotations OpenAPI des demandes de visite ou d'achat.
 */

/**
 * @openapi
 * components:
 *   schemas:
 *     DemandeStatut:
 *       type: object
 *       required: [code, libelle]
 *       properties:
 *         code:
 *           type: string
 *           enum: [en_attente_vendeur, contre_proposition, creneau_confirme, a_planifier_admin, realisee, refusee, annulee, expiree]
 *           example: en_attente_vendeur
 *         libelle:
 *           type: string
 *           example: En attente du vendeur
 *         couleur:
 *           type: string
 *           nullable: true
 *           example: "#b45309"
 *     DemandeParcelle:
 *       type: object
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           example: PARC-VONTO-002
 *         prix_parcelle:
 *           type: string
 *           nullable: true
 *           example: "25000000000"
 *         superficie_calculee_parcelle:
 *           type: string
 *           nullable: true
 *           example: "10000000.00"
 *         superficie_declaree_parcelle:
 *           type: string
 *           nullable: true
 *           example: "10000000"
 *         code_statut:
 *           type: string
 *           example: disponible
 *         libelle_statut:
 *           type: string
 *           nullable: true
 *           example: Disponible
 *         couleur_statut:
 *           type: string
 *           nullable: true
 *           example: "#2e9e5b"
 *     DemandeCompte:
 *       type: object
 *       properties:
 *         numero_compte:
 *           type: string
 *           format: uuid
 *         nom_compte:
 *           type: string
 *           example: Acheteur Test
 *     DemandeContact:
 *       type: object
 *       properties:
 *         numero_compte:
 *           type: string
 *           format: uuid
 *           nullable: true
 *           description: Administrateur affecte, ou null si le contact de repli est utilise.
 *         nom_compte:
 *           type: string
 *           example: Admin Test
 *         telephone_compte:
 *           type: string
 *           nullable: true
 *           example: "0344980507"
 *     Disponibilite:
 *       type: object
 *       properties:
 *         numero_disponibilite:
 *           type: integer
 *           example: 41
 *         numero_compte:
 *           type: string
 *           format: uuid
 *         nom_compte:
 *           type: string
 *           example: Acheteur Test
 *         auteur:
 *           type: string
 *           enum: [acheteur, vendeur, autre]
 *           example: acheteur
 *         debut_disponibilite:
 *           type: string
 *           format: date-time
 *           example: 2026-11-12T09:00:00.000Z
 *         fin_disponibilite:
 *           type: string
 *           format: date-time
 *           example: 2026-11-12T10:00:00.000Z
 *         journee_entiere:
 *           type: boolean
 *           example: false
 *     RendezVous:
 *       type: object
 *       properties:
 *         numero_rdv:
 *           type: integer
 *           example: 7
 *         numero_demande:
 *           type: integer
 *           example: 12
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
 *           example: Bureau TanyMG, Vontovorona
 *         statut_rdv:
 *           type: string
 *           enum: [planifie, effectue, annule, absent]
 *         created_at_rdv:
 *           type: string
 *           format: date-time
 *         updated_at_rdv:
 *           type: string
 *           format: date-time
 *     Demande:
 *       type: object
 *       required: [numero_demande, code_demande, type_demande, statut, parcelle, acheteur, vendeur]
 *       properties:
 *         numero_demande:
 *           type: integer
 *           example: 12
 *         code_demande:
 *           type: string
 *           example: DEM-2026-000012
 *         type_demande:
 *           type: string
 *           enum: [visite, achat]
 *         statut:
 *           $ref: '#/components/schemas/DemandeStatut'
 *         parcelle:
 *           $ref: '#/components/schemas/DemandeParcelle'
 *         acheteur:
 *           $ref: '#/components/schemas/DemandeCompte'
 *         vendeur:
 *           $ref: '#/components/schemas/DemandeCompte'
 *         admin:
 *           type: object
 *           nullable: true
 *           properties:
 *             numero_compte:
 *               type: string
 *               format: uuid
 *             nom_compte:
 *               type: string
 *         contact_admin:
 *           $ref: '#/components/schemas/DemandeContact'
 *         message_demande:
 *           type: string
 *           nullable: true
 *         expire_at_demande:
 *           type: string
 *           format: date-time
 *         created_at_demande:
 *           type: string
 *           format: date-time
 *         updated_at_demande:
 *           type: string
 *           format: date-time
 *         disponibilites:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Disponibilite'
 *         rendez_vous:
 *           allOf:
 *             - $ref: '#/components/schemas/RendezVous'
 *           nullable: true
 *     DisponibiliteInput:
 *       type: object
 *       required: [date]
 *       properties:
 *         date:
 *           type: string
 *           format: date
 *           example: "2026-11-12"
 *         date_fin:
 *           type: string
 *           format: date
 *           example: "2026-11-14"
 *           description: Facultatif. La periode ne peut pas depasser 14 jours.
 *         heure_debut:
 *           type: string
 *           example: "09:00"
 *         heure_fin:
 *           type: string
 *           example: "10:00"
 *           description: Facultatif. Sans heure de fin, la duree par defaut est appliquee.
 *     DemandeCreateRequest:
 *       type: object
 *       required: [numero_parcelle, type_demande, disponibilites]
 *       properties:
 *         numero_parcelle:
 *           type: string
 *           example: PARC-VONTO-002
 *         type_demande:
 *           type: string
 *           enum: [visite, achat]
 *         message_demande:
 *           type: string
 *           maxLength: 2000
 *         disponibilites:
 *           type: array
 *           minItems: 1
 *           items:
 *             $ref: '#/components/schemas/DisponibiliteInput'
 *     DemandeCreateEnvelope:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Demande envoyee. En attente de l'approbation du vendeur.
 *         data:
 *           allOf:
 *             - $ref: '#/components/schemas/Demande'
 *             - type: object
 *               properties:
 *                 contact_admin:
 *                   $ref: '#/components/schemas/DemandeContact'
 *     DemandeEnvelope:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           $ref: '#/components/schemas/Demande'
 *     DemandeListEnvelope:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Demande'
 *     ChoixCreneauRequest:
 *       type: object
 *       required: [numero_disponibilite]
 *       properties:
 *         numero_disponibilite:
 *           type: integer
 *           example: 41
 *         debut:
 *           type: string
 *           format: date-time
 *           description: Facultatif, sous-intervalle de la disponibilite.
 *         fin:
 *           type: string
 *           format: date-time
 *     ContrePropositionRequest:
 *       type: object
 *       required: [disponibilites]
 *       properties:
 *         disponibilites:
 *           type: array
 *           minItems: 1
 *           items:
 *             $ref: '#/components/schemas/DisponibiliteInput'
 *     RefusDemandeRequest:
 *       type: object
 *       required: [motif]
 *       properties:
 *         motif:
 *           type: string
 *           maxLength: 2000
 *     PlanifierRequest:
 *       type: object
 *       required: [debut, fin]
 *       properties:
 *         debut:
 *           type: string
 *           format: date-time
 *         fin:
 *           type: string
 *           format: date-time
 *         point_rdv:
 *           type: string
 *           maxLength: 500
 *     ConfirmerVenteRequest:
 *       type: object
 *       properties:
 *         prix_convenu:
 *           type: number
 *           minimum: 0
 *           description: Facultatif. Utilise le prix de la parcelle par defaut.
 *   parameters:
 *     DemandeId:
 *       in: path
 *       name: id
 *       required: true
 *       schema:
 *         type: integer
 *       description: Identifiant de la demande.
 */

/**
 * @openapi
 * /api/demande:
 *   post:
 *     tags: [Demande]
 *     summary: Creer une demande de visite ou d'achat
 *     description: |
 *       Reserve a un compte USER verifie. La parcelle doit etre disponible et liee a une vente publiee.
 *       Le vendeur, l'administrateur et le contact sont determines cote serveur.
 *     operationId: createDemande
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DemandeCreateRequest'
 *     responses:
 *       '201':
 *         description: Demande creee, en attente du vendeur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeCreateEnvelope'
 *       '400':
 *         description: Donnees invalides.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '403':
 *         description: Compte non verifie ou role incompatible.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Parcelle indisponible, non publiee, deja demandee, ou creneaux en conflit.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   get:
 *     tags: [Demande]
 *     summary: Lister les demandes accessibles
 *     description: |
 *       Un utilisateur voit ses demandes d'acheteur et de vendeur. Un administrateur voit tout.
 *     operationId: listDemandes
 *     parameters:
 *       - in: query
 *         name: statut
 *         schema:
 *           type: string
 *           enum: [en_attente_vendeur, contre_proposition, creneau_confirme, a_planifier_admin, realisee, refusee, annulee, expiree]
 *       - in: query
 *         name: statuts
 *         required: false
 *         description: |
 *           Plusieurs statuts de demande (repétés ou separates par des virgules).
 *           Quand des statuts sont precises, les demandes correspondantes sont retournes
 *           quel que soit le filtre par defaut "demandes a traiter".
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *             enum: [en_attente_vendeur, contre_proposition, creneau_confirme, a_planifier_admin, realisee, refusee, annulee, expiree]
 *       - in: query
 *         name: q
 *         required: false
 *         description: |
 *           Recherche texte sur le numero de demande, le code de demande,
 *           le numero de parcelle et le nom du vendeur (casse et accents ignores).
 *         schema:
 *           type: string
 *           maxLength: 100
 *       - in: query
 *         name: region
 *         required: false
 *         description: Code de la region administrative de la vente liee a la parcelle.
 *         schema:
 *           type: string
 *       - in: query
 *         name: commune
 *         required: false
 *         description: Code de la commune administrative de la vente liee a la parcelle.
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [acheteur, vendeur]
 *         description: Filtrer les demandes de l'utilisateur connecte.
 *     responses:
 *       '200':
 *         description: Demandes accessibles.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeListEnvelope'
 *       '400':
 *         description: Filtre invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}:
 *   get:
 *     tags: [Demande]
 *     summary: Consulter une demande
 *     operationId: getDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     responses:
 *       '200':
 *         description: Detail de la demande.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '403':
 *         description: Demande appartenant a un autre compte.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '404':
 *         description: Demande introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/choisir:
 *   post:
 *     tags: [Demande]
 *     summary: Choisir un creneau
 *     description: Reserve au vendeur. Cree le rendez-vous et passe la demande a `creneau_confirme`.
 *     operationId: choisirCreneauDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChoixCreneauRequest'
 *     responses:
 *       '200':
 *         description: Creneau confirme.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '403':
 *         description: Compte non vendeur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '404':
 *         description: Demande ou creneau introuvable.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Demande inactive ou rendez-vous deja existant.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/contre-proposition:
 *   post:
 *     tags: [Demande]
 *     summary: Proposer d'autres creneaux
 *     description: |
 *       Reserve au vendeur. Si un recouvrement suffisant existe avec les creneaux de l'acheteur,
 *       le rendez-vous est cree automatiquement. Sinon la demande passe a `a_planifier_admin`.
 *     operationId: contrePropositionDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContrePropositionRequest'
 *     responses:
 *       '200':
 *         description: Contre-proposition enregistree.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '400':
 *         description: Creneaux invalides ou trop nombreux.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Demande inactive ou rendez-vous deja existant.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/refuser:
 *   post:
 *     tags: [Demande]
 *     summary: Refuser une demande
 *     description: Reserve au vendeur. Le motif est enregistre dans `message_demande`.
 *     operationId: refuserDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefusDemandeRequest'
 *     responses:
 *       '200':
 *         description: Demande refusee.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '400':
 *         description: Motif manquant.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Demande inactive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/annuler:
 *   post:
 *     tags: [Demande]
 *     summary: Annuler une demande
 *     description: Reserve a l'acheteur ou a l'administration. Un rendez-vous existant est annule.
 *     operationId: annulerDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     responses:
 *       '200':
 *         description: Demande annulee.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '403':
 *         description: Compte ni acheteur ni administrateur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Demande inactive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/planifier:
 *   post:
 *     tags: [Demande]
 *     summary: Planifier ou modifier le rendez-vous
 *     description: Reserve a l'administration.
 *     operationId: planifierDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PlanifierRequest'
 *     responses:
 *       '200':
 *         description: Rendez-vous planifie.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DemandeEnvelope'
 *       '400':
 *         description: Horaires invalides.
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
 *       '409':
 *         description: Demande inactive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @openapi
 * /api/demande/{id}/confirmer-vente:
 *   post:
 *     tags: [Demande]
 *     summary: Confirmer la vente
 *     description: |
 *       Reserve a l'administration. Cree la transaction, passe la parcelle a `indisponible`,
 *       conclut la vente publiee et annule les autres demandes actives sur la parcelle.
 *     operationId: confirmerVenteDemande
 *     parameters:
 *       - $ref: '#/components/parameters/DemandeId'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConfirmerVenteRequest'
 *     responses:
 *       '200':
 *         description: Vente confirmee.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Vente confirmee.
 *                 data:
 *                   type: object
 *                   properties:
 *                     demande:
 *                       $ref: '#/components/schemas/Demande'
 *                     transaction:
 *                       $ref: '#/components/schemas/Transaction'
 *       '400':
 *         description: Demande qui n'est pas un achat, ou prix invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '409':
 *         description: Parcelle deja indisponible ou demande inactive.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
