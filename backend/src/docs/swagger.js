/**
 * Construction de la spécification OpenAPI 3.0 servie sur /api-docs.
 */
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import swaggerJsdoc from "swagger-jsdoc";
import components from "./components.js";
import { getSwaggerServers } from "../utils/publicUrls.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// index.js charge .env après ses imports statiques : on le recharge ici pour avoir PORT.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const PORT = process.env.PORT || 3000;

const definition = {
  openapi: "3.0.3",
  info: {
    title: "TanyMG API",
    version: "1.0.0",
    description: [
      "API REST de gestion foncière (parcelles, environnements, statuts, relations).",
      "",
      "Toutes les réponses suivent l'enveloppe `{ message, data }` ; les erreurs suivent `{ error }`.",
      "La géométrie des parcelles est du GeoJSON `MultiPolygon` en WGS84 (SRID 4326).",
      "",
      "**Tester depuis cette page** : cliquez sur un endpoint, puis sur `Try it out`, renseignez les",
      "paramètres et exécutez. Les données de démonstration sont créées par `node scripts/init-db.js`",
      "(`PARC-TEST-001`, environnement `1`, statut `disponible`, compte `1`).",
    ].join("\n"),
  },
  servers: getSwaggerServers({ port: PORT }),
  tags: [
    {
      name: "Parcelle",
      description: "Parcelles cadastrales et leur géométrie PostGIS.",
    },
    {
      name: "Environnement",
      description: "Réseaux et risques géographiques (route, eau, inondation…).",
    },
    {
      name: "Statut",
      description: "Statuts de commercialisation (disponible, reserve, vendu).",
    },
    {
      name: "Fournir",
      description: "Association parcelle ↔ environnement avec une distance.",
    },
    {
      name: "Vente",
      description:
        "Depot d'un dossier de vente : declaration du vendeur, pieces obligatoires, examen par l'admin, affectation d'un geometre et renseignement de la parcelle.",
    },
    {
      name: "Utilisateur",
      description: "Comptes utilisateurs. Contrôleur actuellement à l'état de stub.",
    },
    {
      name: "Authentification",
      description:
        "Connexion par numero de compte et mot de passe bcrypt, jeton JWT et session courante.",
    },
    {
      name: "Vérification",
      description:
        "Envoi des pièces d'identité et validation des comptes par un administrateur.",
    },
    {
      name: "Géocodage",
      description:
        "Recherche de lieux via Nominatim et suggestions locales PostGIS (sans autocomplétion Nominatim).",
    },
    {
      name: "Itinéraire",
      description:
        "Calcul d'un itinéraire voiture ou à pied jusqu'au centre d'une parcelle, depuis la position de l'utilisateur ou un point choisi sur la carte.",
    },
    {
      name: "Demande",
      description:
        "Demandes de visite ou d'achat, disponibilites, contre-propositions et confirmation de vente.",
    },
    {
      name: "Notification",
      description: "Notifications applicatives du compte connecte.",
    },
    {
      name: "RendezVous",
      description: "Rendez-vous de visite ou de vente geres par l'administration.",
    },
    {
      name: "Transaction",
      description: "Historique des ventes conclues.",
    },
    {
      name: "Territoire",
      description:
        "Régions, communes et fokontany utilisés par les filtres de la liste des parcelles.",
    },
    {
      name: "Système",
      description: "Vérifications techniques du serveur.",
    },
  ],
  components,
  paths: {
    "/": {
      get: {
        tags: ["Système"],
        summary: "Vérifier que le serveur répond",
        description: "Point d'entrée de santé, sans accès à la base de données.",
        operationId: "getHealth",
        responses: {
          200: {
            description: "Serveur opérationnel.",
            content: {
              "application/json": {
                schema: { type: "object", properties: { message: { type: "string" } } },
                example: {
                  message:
                    "Votre backend Node.js + PostgreSQL/PostGIS est sécurisé et opérationnel !",
                },
              },
            },
          },
        },
      },
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition,
  // glob attend des séparateurs POSIX, même sous Windows
  apis: [path.join(__dirname, "*.docs.js").replace(/\\/g, "/")],
});

export default swaggerSpec;
