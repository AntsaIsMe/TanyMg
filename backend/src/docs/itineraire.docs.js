/**
 * Annotations OpenAPI de l'endpoint /api/itineraire.
 *
 * Calcule un itinéraire voiture ou à pied jusqu'au centre d'une parcelle.
 * La destination est le centre du polygone, calculé côté serveur avec
 * ST_PointOnSurface ; le client ne fournit jamais les coordonnées
 * d'arrivée.
 *
 * Accessible à tous les rôles authentifiés.
 */

import { ATTRIBUTION } from "../services/openRouteService.js";

/**
 * @openapi
 * /api/itineraire:
 *   get:
 *     tags: [Itinéraire]
 *     summary: Calculer un itinéraire vers une parcelle
 *     description: |
 *       Calcule un itinéraire routier (voiture ou à pied) entre un point de
 *       départ et le centre d'une parcelle.
 *
 *       Paramètres :
 *       - from : latitude,longitude du point de départ (obligatoire).
 *       - parcelle : numéro de la parcelle de destination (obligatoire).
 *       - mode : driving (défaut) ou foot.
 *
 *       La destination est le centre du polygone de la parcelle, calculé
 *       côté serveur avec ST_PointOnSurface. Le dernier point du tracé est
 *       le point routier le plus proche ; le dernier tronçon jusqu'au centre
 *       de la parcelle est à traiter en pointillés côté client.
 *
 *       Si aucun itinéraire n'est trouvé, la réponse est 200 avec
 *       found: false (pas d'erreur). Si le service de routage est
 *       indisponible, la réponse est 502. Si la clé OPENROUTE_KEY n'est pas
 *       configurée, la réponse est 503.
 *     operationId: getItineraire
 *     parameters:
 *       - in: query
 *         name: from
 *         required: true
 *         description: Point de départ, au format latitude,longitude.
 *         schema:
 *           type: string
 *           example: -18.876,47.525
 *       - in: query
 *         name: parcelle
 *         required: true
 *         description: Numéro de la parcelle de destination.
 *         schema:
 *           type: string
 *           example: PARC-VONTO-001
 *       - in: query
 *         name: mode
 *         required: false
 *         description: Profil de routage. driving (voiture) par défaut, foot pour la marche à pied.
 *         schema:
 *           type: string
 *           enum: [driving, foot]
 *           default: driving
 *           example: driving
 *     responses:
 *       '200':
 *         description: |
 *           Itinéraire calculé, ou found: false si aucune route n'existe.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ItineraireEnvelope'
 *             example:
 *               message: itineraire fetched successfully
 *               data:
 *                 found: true
 *                 mode: driving
 *                 distance_m: 5663
 *                 duration_s: 916
 *                 geometry:
 *                   type: LineString
 *                   coordinates:
 *                     - [47.4956, -18.8977]
 *                     - [47.5212, -18.8794]
 *                 destination:
 *                   lat: -18.8823
 *                   lon: 47.5209
 *                 arrival:
 *                   lat: -18.8794
 *                   lon: 47.5212
 *                 attribution: © OpenRouteService, OpenStreetMap contributors
 *       '400':
 *         description: |
 *           Paramètre from, parcelle ou mode invalide.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: paramètre `from` requis (format lat,lon)
 *       '404':
 *         description: La parcelle demandée n'existe pas.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: parcelle introuvable
 *       '429':
 *         description: |
 *           Trop de requêtes en attente vers le service de routage.
 *         headers:
 *           Retry-After:
 *             description: Délai d'attente conseillé, en secondes.
 *             schema:
 *               type: integer
 *               example: 1
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       '502':
 *         description: Le service de routage est indisponible.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Le service de routage est indisponible.
 *       '503':
 *         description: |
 *           La clé OpenRouteService n'est pas configurée côté serveur.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: Le service d'itinéraire n'est pas configuré côté serveur.
 *       '500':
 *         $ref: '#/components/responses/InternalError'
 */
