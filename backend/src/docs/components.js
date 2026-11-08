/**
 * Composants OpenAPI partagés (schémas, paramètres, réponses).
 * Les types, énumérations et contraintes reflètent db/schema.sql.
 */

const geometry = {
  type: "object",
  description:
    "Géométrie GeoJSON en WGS84 (SRID 4326). Seul le type `MultiPolygon` est accepté.",
  required: ["type", "coordinates"],
  properties: {
    type: {
      type: "string",
      enum: ["MultiPolygon"],
      example: "MultiPolygon",
    },
    coordinates: {
      type: "array",
      description:
        "Liste de polygones. Chaque polygone est une liste d'anneaux, chaque anneau une liste de points `[longitude, latitude]` dont le premier et le dernier sont identiques.",
      items: {
        type: "array",
        items: {
          type: "array",
          items: {
            type: "array",
            items: { type: "number" },
            minItems: 2,
            maxItems: 2,
          },
          minItems: 4,
        },
      },
    },
  },
};

const parcelle = {
  type: "object",
  description:
    "Note : les colonnes PostgreSQL `NUMERIC` sont sérialisées en **chaînes** par node-postgres (ex. `\"32634.44\"`). Le type `number` est conservé ici pour la lisibilité du contrat.",
  required: [
    "numero_parcelle",
    "geom_parcelle",
    "statut_juridique_parcelle",
    "methode_leve_parcelle",
    "code_statut",
    "numero_compte",
  ],
  properties: {
    numero_parcelle: {
      type: "string",
      maxLength: 30,
      example: "PARC-TEST-001",
      description: "Clé primaire de la parcelle.",
    },
    geom_parcelle: { $ref: "#/components/schemas/GeoJsonMultiPolygon" },
    superficie_calculee_parcelle: {
      type: "number",
      nullable: true,
      readOnly: true,
      example: 1500.42,
      description:
        "Surface en m² calculée par le trigger PostgreSQL (`ST_Area` reprojeté en EPSG:29702). Non modifiable par l'API.",
    },
    superficie_declaree_parcelle: {
      type: "number",
      nullable: true,
      example: 1500,
      description: "Surface déclarée par le propriétaire, en m².",
    },
    prix_parcelle: {
      type: "number",
      nullable: true,
      minimum: 0,
      example: 25000000,
      description: "Prix demandé.",
    },
    statut_juridique_parcelle: {
      type: "string",
      enum: ["titre", "certificat_foncier", "non_titre"],
      example: "titre",
    },
    reference_titre_parcelle: {
      type: "string",
      nullable: true,
      maxLength: 100,
      example: "TIT-001",
    },
    methode_leve_parcelle: {
      type: "string",
      enum: ["gnss", "digitalisation", "plan_existant"],
      example: "gnss",
      description: "Méthode de levé utilisée pour produire la géométrie.",
    },
    precision_cm_parcelle: {
      type: "integer",
      nullable: true,
      minimum: 0,
      example: 5,
      description: "Précision du levé en centimètres.",
    },
    date_leve_parcelle: {
      type: "string",
      format: "date",
      nullable: true,
      example: "2026-01-01",
    },
    litige_parcelle: {
      type: "boolean",
      default: false,
      example: false,
    },
    score_securite_parcelle: {
      type: "integer",
      nullable: true,
      minimum: 0,
      maximum: 100,
      example: 85,
      description: "Score de sécurité foncière de 0 à 100.",
    },
    created_at_parcelle: {
      type: "string",
      format: "date-time",
      readOnly: true,
      example: "2026-02-14T09:30:00.000Z",
    },
    updated_at_parcelle: {
      type: "string",
      format: "date-time",
      readOnly: true,
      example: "2026-02-14T09:30:00.000Z",
    },
    code_statut: {
      type: "string",
      maxLength: 20,
      example: "disponible",
      description: "Référence `statut.code_statut`.",
    },
    numero_compte: {
      type: "integer",
      example: 1,
      description: "Référence `compte.numero_compte` (propriétaire).",
    },
  },
};

const environnement = {
  type: "object",
  required: ["numero_environnement", "nom_environnement", "categorie_environnement", "type_environnement"],
  properties: {
    numero_environnement: {
      type: "integer",
      readOnly: true,
      example: 1,
      description: "Identifiant généré (`SERIAL`).",
    },
    nom_environnement: {
      type: "string",
      maxLength: 150,
      example: "Route principale",
      description: "Nom unique.",
    },
    categorie_environnement: {
      type: "string",
      enum: ["reseau", "risque"],
      example: "reseau",
    },
    type_environnement: {
      type: "string",
      enum: ["route", "eau", "electricite", "inondation", "erosion"],
      example: "route",
    },
    niveau_environnement: {
      type: "string",
      nullable: true,
      enum: ["faible", "moyen", "eleve"],
      example: "faible",
    },
  },
};

const statut = {
  type: "object",
  required: ["code_statut", "libelle_statut", "couleur_statut"],
  properties: {
    code_statut: {
      type: "string",
      maxLength: 20,
      example: "disponible",
      description: "Clé primaire (code technique).",
    },
    libelle_statut: {
      type: "string",
      maxLength: 50,
      example: "Disponible",
    },
    couleur_statut: {
      type: "string",
      pattern: "^#[0-9A-Fa-f]{6}$",
      example: "#2e9e5b",
      description: "Couleur hexadécimale `#RRGGBB`.",
    },
  },
};

const fournir = {
  type: "object",
  required: ["numero_parcelle", "numero_environnement"],
  properties: {
    numero_parcelle: {
      type: "string",
      maxLength: 30,
      example: "PARC-TEST-001",
      description: "Clé composée, première moitié.",
    },
    numero_environnement: {
      type: "integer",
      example: 1,
      description: "Clé composée, seconde moitié.",
    },
    distance_fournir: {
      type: "number",
      nullable: true,
      minimum: 0,
      example: 15.5,
      description:
        "Distance entre la parcelle et l'environnement, en mètres. Colonne `NUMERIC` : renvoyée sous forme de chaîne (`\"15.50\"`).",
    },
  },
};

const compte = {
  type: "object",
  description: "Compte utilisateur persisté dans la table `compte`.",
  required: ["nom_compte", "telephone_compte", "code_role"],
  properties: {
    numero_compte: {
      type: "string",
      format: "uuid",
      readOnly: true,
      example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
    },
    nom_compte: {
      type: "string",
      maxLength: 100,
      example: "Vendeur Test",
    },
    telephone_compte: {
      type: "string",
      pattern: "^0[0-9]{9}$",
      maxLength: 20,
      example: "0344980505",
      description: "Numéro de téléphone à 10 chiffres, identifiant de connexion.",
    },
    password_compte: {
      type: "string",
      format: "password",
      writeOnly: true,
      minLength: 8,
      example: "password",
      description: "Jamais renvoyé par l'API.",
    },
    code_role: {
      type: "string",
      enum: ["ADMIN", "USER", "GEOM"],
      example: "USER",
    },
    cin_recto: {
      type: "string",
      nullable: true,
      readOnly: true,
      example: "uploads/comptes/22dffaf2-1c7c-44ef-aeef-32f2fa9f8748/recto-1793990000000-a1b2c3d4e5f6a7b8.jpg",
      description:
        "Chemin relatif du fichier sous `UPLOADS_DIR`. Rempli uniquement via un fichier multipart `cin_recto`.",
    },
    cin_verso: {
      type: "string",
      nullable: true,
      readOnly: true,
      example: "uploads/comptes/22dffaf2-1c7c-44ef-aeef-32f2fa9f8748/verso-1793990000001-b1c2d3e4f5a6b7c8.pdf",
      description:
        "Chemin relatif du fichier sous `UPLOADS_DIR`. Rempli uniquement via un fichier multipart `cin_verso`.",
    },
    cin_numero: {
      type: "string",
      nullable: true,
      maxLength: 30,
      example: "101000123456",
    },
    adresse: {
      type: "string",
      nullable: true,
      example: "Rue 1, Tana",
    },
    verifie: {
      type: "boolean",
      example: true,
    },
    cin_soumis: {
      type: "boolean",
      readOnly: true,
      example: false,
      description:
        "`true` quand les deux faces de la CIN sont présentes et que le compte attend une validation.",
    },
    verification_statut: {
      type: "string",
      readOnly: true,
      enum: ["verifie", "en_attente", "non_verifie"],
      example: "en_attente",
    },
    created_at_compte: {
      type: "string",
      format: "date-time",
      readOnly: true,
      example: "2026-02-14T09:30:00.000Z",
    },
  },
};

const envelope = (dataSchema, list = false) => ({
  type: "object",
  required: ["message", "data"],
  properties: {
    message: {
      type: "string",
      example: list ? "resources fetched successfully" : "resource fetched successfully",
    },
    data: list ? { type: "array", items: dataSchema } : dataSchema,
  },
});

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const geocodePlace = {
  type: "object",
  description:
    "Lieu géocodé par Nominatim. `lat`/`lon` sont convertis en nombres ; `boundingbox` est au format Nominatim `[lat_min, lat_max, lon_min, lon_max]`.",
  required: ["display_name", "lat", "lon"],
  properties: {
    place_id: { type: "integer", nullable: true, example: 123456 },
    osm_type: { type: "string", nullable: true, example: "way" },
    osm_id: { type: "integer", nullable: true, example: 987654 },
    display_name: {
      type: "string",
      example: "Ivandry, 5e Arrondissement, Antananarivo, Analamanga, Madagascar",
    },
    name: { type: "string", nullable: true, example: "Ivandry" },
    type: { type: "string", nullable: true, example: "suburb" },
    lat: { type: "number", example: -18.876 },
    lon: { type: "number", example: 47.525 },
    boundingbox: {
      type: "array",
      nullable: true,
      items: { type: "number" },
      example: [-18.89, -18.86, 47.51, 47.54],
    },
  },
};

const geocodeSuggestion = {
  type: "object",
  description:
    "Suggestion issue des parcelles et des zones administratives seedées (aucun appel Nominatim). `display_name` est utilisé tel quel dans la liste déroulante.",
  required: ["level", "code", "name", "display_name", "lat", "lon", "bbox"],
  properties: {
    level: {
      type: "string",
      enum: ["parcelle", "region", "commune", "fokontany"],
      example: "parcelle",
    },
    code: {
      type: "string",
      description:
        "Numéro de parcelle ou code administratif de référence (à réutiliser comme filtre).",
      example: "PARC-VONTO-001",
    },
    name: { type: "string", example: "PARC-VONTO-001" },
    display_name: {
      type: "string",
      description: "Nom et hiérarchie lisibles (ou numéro de parcelle).",
      example: "PARC-VONTO-001",
    },
    lat: { type: "number", example: -18.983 },
    lon: { type: "number", example: 47.422 },
    bbox: {
      type: "object",
      description: "Étendue géographique, utilisée pour cadrer la carte.",
      required: ["minLon", "minLat", "maxLon", "maxLat"],
      properties: {
        minLon: { type: "number", example: 47.4208 },
        minLat: { type: "number", example: -18.9862 },
        maxLon: { type: "number", example: 47.4234 },
        maxLat: { type: "number", example: -18.9807 },
      },
    },
  },
};

const geocodeError = {
  type: "object",
  required: ["error"],
  properties: {
    error: { type: "string", example: "le service de géocodage est indisponible" },
    param: {
      type: "string",
      nullable: true,
      description:
        "Paramètre administratif fautif (`region`, `commune`, `fokontany`) quand le nom est inconnu ou ambigu.",
      example: "commune",
    },
    candidates: {
      type: "array",
      description:
        "Codes des zones candidates quand un nom désigne plusieurs zones : renvoyez une requête avec l'un de ces codes.",
      items: {
        type: "object",
        properties: {
          code: { type: "string", example: "MG11103290" },
          name: { type: "string", example: "Fiadanana" },
        },
      },
    },
  },
};

export const components = {
  securitySchemes: {
    bearerAuth: {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      description:
        "Jeton renvoyé par `POST /api/auth/login`, à envoyer dans l'en-tête `Authorization: Bearer <token>`.",
    },
  },
  schemas: {
    Error: {
      type: "object",
      required: ["error"],
      properties: {
        error: {
          type: "string",
          example: "parcelle not found",
          description: "Message d'erreur brut renvoyé par le contrôleur (pas de code applicatif).",
        },
      },
    },
    MessageEnvelope: {
      type: "object",
      required: ["message", "data"],
      properties: {
        message: { type: "string", example: "operation successful" },
        data: { description: "Charge utile, de forme variable selon la ressource." },
      },
    },
    TerritoireArea: {
      type: "object",
      required: ["code", "name"],
      properties: {
        code: {
          type: "string",
          description: "Code administratif officiel.",
          example: "MG11",
        },
        name: {
          type: "string",
          description: "Nom de la zone administrative.",
          example: "Analamanga",
        },
      },
    },

    GeoJsonMultiPolygon: geometry,
    Parcelle: parcelle,
    Environnement: environnement,

    ItineraireEnvelope: {
      type: "object",
      required: ["message", "data"],
      properties: {
        message: { type: "string", example: "itineraire fetched successfully" },
        data: {
          type: "object",
          required: ["found", "mode", "distance_m", "duration_s", "geometry", "destination"],
          properties: {
            found: { type: "boolean", example: true, description: "Un itinéraire routier a été trouvé." },
            mode: { type: "string", enum: ["driving", "foot"], example: "driving", description: "Profil de routage demandé." },
            distance_m: { type: "integer", example: 5663, description: "Distance totale de l'itinéraire, en mètres." },
            duration_s: { type: "integer", example: 916, description: "Durée estimée de l'itinéraire, en secondes." },
            geometry: {
              type: "object",
              description: "Tracé de l'itinéraire, GeoJSON LineString ([longitude, latitude]).",
              required: ["type", "coordinates"],
              properties: {
                type: { type: "string", enum: ["LineString"], example: "LineString" },
                coordinates: {
                  type: "array",
                  items: {
                    type: "array",
                    items: { type: "number", minItems: 2, maxItems: 2 },
                    minItems: 2,
                  },
                  example: [[47.5, -18.9], [47.52, -18.88]],
                },
              },
            },
            destination: {
              type: "object",
              description: "Centre de la parcelle (calculé avec ST_PointOnSurface).",
              required: ["lat", "lon"],
              properties: {
                lat: { type: "number", example: -18.8823 },
                lon: { type: "number", example: 47.5209 },
              },
            },
            arrival: {
              type: "object",
              description: "Dernier point routier du tracé, raccord au dernier tronçon vers le centre.",
              required: ["lat", "lon"],
              properties: {
                lat: { type: "number", example: -18.8794 },
                lon: { type: "number", example: 47.5212 },
              },
            },
            attribution: { type: "string", example: "© OpenRouteService, OpenStreetMap contributors" },
          },
        },
      },
    },
    Statut: statut,
    Fournir: fournir,
    Compte: compte,
    LoginRequest: {
      type: "object",
      required: ["numero", "password"],
      properties: {
        numero: {
          type: "string",
          pattern: "^0[0-9]{9}$",
          description:
            "Numéro de téléphone (`compte.telephone_compte`). Les espaces sont ignorés.",
          example: "0344980505",
        },
        password: {
          type: "string",
          format: "password",
          minLength: 1,
          example: "password",
        },
      },
    },
    TelephoneUpdateRequest: {
      type: "object",
      required: ["telephone", "password"],
      properties: {
        telephone: {
          type: "string",
          pattern: "^0[0-9]{9}$",
          example: "0341234567",
          description: "Nouveau numéro de téléphone.",
        },
        password: {
          type: "string",
          format: "password",
          description: "Mot de passe actuel du compte.",
        },
      },
    },
    CinUploadRequest: {
      type: "object",
      required: ["cin_recto", "cin_verso"],
      properties: {
        cin_recto: { type: "string", format: "binary" },
        cin_verso: { type: "string", format: "binary" },
      },
    },
    VerificationUpdateRequest: {
      type: "object",
      required: ["verifie"],
      properties: {
        verifie: { type: "boolean", example: true },
      },
    },
    AuthSession: {
      type: "object",
      required: ["token", "compte"],
      properties: {
        token: {
          type: "string",
          description:
            "Jeton JWT signé en HS256. À envoyer dans `Authorization: Bearer <token>`.",
          example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        },
        compte: ref("Compte"),
      },
    },
    GeocodePlace: geocodePlace,
    GeocodeSuggestion: geocodeSuggestion,
    GeocodeError: geocodeError,
    GeocodeSearchEnvelope: {
      type: "object",
      required: ["message", "data", "attribution"],
      properties: {
        message: { type: "string", example: "geocode results fetched successfully" },
        data: { type: "array", items: ref("GeocodePlace") },
        attribution: {
          type: "string",
          example: "© OpenStreetMap contributors",
          description: "Attribution imposée par la politique d'usage de Nominatim.",
        },
      },
    },
    GeocodeSuggestionEnvelope: envelope(ref("GeocodeSuggestion"), true),

    ParcelleCreate: {
      type: "object",
      required: [
        "numero_parcelle",
        "geom_parcelle",
        "statut_juridique_parcelle",
        "methode_leve_parcelle",
        "code_statut",
        "numero_compte",
      ],
      properties: {
        numero_parcelle: { $ref: "#/components/schemas/Parcelle/properties/numero_parcelle" },
        geom_parcelle: {
          ...geometry,
          description:
            "Géométrie `MultiPolygon` à enregistrer. Le champ `geometry` est accepté comme alias par le contrôleur.",
        },
        superficie_declaree_parcelle: { $ref: "#/components/schemas/Parcelle/properties/superficie_declaree_parcelle" },
        prix_parcelle: { $ref: "#/components/schemas/Parcelle/properties/prix_parcelle" },
        statut_juridique_parcelle: { $ref: "#/components/schemas/Parcelle/properties/statut_juridique_parcelle" },
        reference_titre_parcelle: { $ref: "#/components/schemas/Parcelle/properties/reference_titre_parcelle" },
        methode_leve_parcelle: { $ref: "#/components/schemas/Parcelle/properties/methode_leve_parcelle" },
        precision_cm_parcelle: { $ref: "#/components/schemas/Parcelle/properties/precision_cm_parcelle" },
        date_leve_parcelle: { $ref: "#/components/schemas/Parcelle/properties/date_leve_parcelle" },
        litige_parcelle: { $ref: "#/components/schemas/Parcelle/properties/litige_parcelle" },
        score_securite_parcelle: { $ref: "#/components/schemas/Parcelle/properties/score_securite_parcelle" },
        code_statut: { $ref: "#/components/schemas/Parcelle/properties/code_statut" },
        numero_compte: { $ref: "#/components/schemas/Parcelle/properties/numero_compte" },
      },
    },

    ParcelleUpdate: {
      type: "object",
      description:
        "Mise à jour partielle : seuls les champs présents sont écrits. `numero_parcelle` et `superficie_calculee_parcelle` ne sont pas modifiables. Un corps vide renvoie 400.",
      properties: {
        geom_parcelle: {
          ...geometry,
          description: "Nouvelle géométrie `MultiPolygon`. Alias accepté : `geometry`.",
        },
        superficie_declaree_parcelle: { $ref: "#/components/schemas/Parcelle/properties/superficie_declaree_parcelle" },
        prix_parcelle: { $ref: "#/components/schemas/Parcelle/properties/prix_parcelle" },
        statut_juridique_parcelle: { $ref: "#/components/schemas/Parcelle/properties/statut_juridique_parcelle" },
        reference_titre_parcelle: { $ref: "#/components/schemas/Parcelle/properties/reference_titre_parcelle" },
        methode_leve_parcelle: { $ref: "#/components/schemas/Parcelle/properties/methode_leve_parcelle" },
        precision_cm_parcelle: { $ref: "#/components/schemas/Parcelle/properties/precision_cm_parcelle" },
        date_leve_parcelle: { $ref: "#/components/schemas/Parcelle/properties/date_leve_parcelle" },
        litige_parcelle: { $ref: "#/components/schemas/Parcelle/properties/litige_parcelle" },
        score_securite_parcelle: { $ref: "#/components/schemas/Parcelle/properties/score_securite_parcelle" },
        code_statut: { $ref: "#/components/schemas/Parcelle/properties/code_statut" },
        numero_compte: { $ref: "#/components/schemas/Parcelle/properties/numero_compte" },
      },
    },

    EnvironnementCreate: {
      type: "object",
      required: ["nom_environnement", "categorie_environnement", "type_environnement"],
      properties: {
        nom_environnement: { $ref: "#/components/schemas/Environnement/properties/nom_environnement" },
        categorie_environnement: { $ref: "#/components/schemas/Environnement/properties/categorie_environnement" },
        type_environnement: { $ref: "#/components/schemas/Environnement/properties/type_environnement" },
        niveau_environnement: { $ref: "#/components/schemas/Environnement/properties/niveau_environnement" },
      },
    },

    EnvironnementUpdate: {
      type: "object",
      description:
        "Mise à jour partielle via `COALESCE` : un champ absent ou `null` conserve sa valeur actuelle.",
      properties: {
        nom_environnement: { $ref: "#/components/schemas/Environnement/properties/nom_environnement" },
        categorie_environnement: { $ref: "#/components/schemas/Environnement/properties/categorie_environnement" },
        type_environnement: { $ref: "#/components/schemas/Environnement/properties/type_environnement" },
        niveau_environnement: { $ref: "#/components/schemas/Environnement/properties/niveau_environnement" },
      },
    },

    StatutCreate: {
      type: "object",
      required: ["code_statut", "libelle_statut", "couleur_statut"],
      properties: {
        code_statut: { $ref: "#/components/schemas/Statut/properties/code_statut" },
        libelle_statut: { $ref: "#/components/schemas/Statut/properties/libelle_statut" },
        couleur_statut: { $ref: "#/components/schemas/Statut/properties/couleur_statut" },
      },
    },

    StatutUpdate: {
      type: "object",
      description:
        "Mise à jour partielle via `COALESCE`. `code_statut` est la clé et ne peut pas être modifié.",
      properties: {
        libelle_statut: { $ref: "#/components/schemas/Statut/properties/libelle_statut" },
        couleur_statut: { $ref: "#/components/schemas/Statut/properties/couleur_statut" },
      },
    },

    FournirCreate: {
      type: "object",
      required: ["numero_parcelle", "numero_environnement"],
      properties: {
        numero_parcelle: { $ref: "#/components/schemas/Fournir/properties/numero_parcelle" },
        numero_environnement: { $ref: "#/components/schemas/Fournir/properties/numero_environnement" },
        distance_fournir: { $ref: "#/components/schemas/Fournir/properties/distance_fournir" },
      },
    },

    FournirUpdate: {
      type: "object",
      required: ["distance_fournir"],
      properties: {
        distance_fournir: { $ref: "#/components/schemas/Fournir/properties/distance_fournir" },
      },
    },

    VenteStatut: {
      type: "object",
      required: ["code", "libelle", "couleur"],
      properties: {
        code: {
          type: "string",
          enum: [
            "en_attente",
            "geometre_affecte",
            "leve_recu",
            "approuvee",
            "refusee",
            "terminee",
            "conclue",
          ],
          example: "en_attente",
        },
        libelle: { type: "string", example: "En attente" },
        couleur: { type: "string", example: "#b45309" },
      },
    },
    VenteVendeur: {
      type: "object",
      required: ["qualite"],
      properties: {
        numero_compte: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
        },
        nom_compte: { type: "string", example: "Vendeur Test" },
        telephone_compte: { type: "string", example: "0344980505" },
        cin: {
          type: "string",
          nullable: true,
          pattern: "^[0-9]{12}$",
          example: "101000123456",
          description: "Numero de carte d'identite, 12 chiffres.",
        },
        qualite: {
          type: "string",
          enum: ["proprietaire", "heritier", "mandataire", "societe"],
          example: "proprietaire",
        },
      },
    },
    VenteLocalisation: {
      type: "object",
      properties: {
        region: {
          type: "object",
          properties: {
            code: { type: "string", nullable: true, example: "MG11" },
            nom: { type: "string", nullable: true, example: "Analamanga" },
          },
        },
        commune: {
          type: "object",
          properties: {
            code: { type: "string", nullable: true, example: "MG11107019" },
            nom: { type: "string", nullable: true, example: "Antananarivo Atsimondrano" },
          },
        },
        fokontany: {
          type: "object",
          properties: {
            code: { type: "string", nullable: true, example: "MG11107019004" },
            nom: { type: "string", nullable: true, example: "Antanety II" },
          },
        },
        lieu_dit: {
          type: "string",
          nullable: true,
          maxLength: 255,
          example: "Ambohimanga",
        },
      },
    },
    VenteDeclaration: {
      type: "object",
      properties: {
        prix: {
          type: "number",
          nullable: true,
          minimum: 0,
          example: 35000000,
          description: "Prix declare par le vendeur.",
        },
        superficie_declaree: {
          type: "number",
          nullable: true,
          minimum: 0,
          example: 1500,
          description: "Surface declaree en m2, avant le leve du geometre.",
        },
        litige: { type: "boolean", example: false },
        statut_foncier: {
          type: "string",
          nullable: true,
          enum: ["titre_immacule", "cadastre", "non_titre_certificat", "autre"],
          example: "titre_immacule",
        },
        duplicata_titre: { type: "boolean", example: false },
      },
    },
    VenteEngagements: {
      type: "object",
      properties: {
        honneur: { type: "boolean", example: true },
        verification: { type: "boolean", example: true },
        presence: { type: "boolean", example: true },
      },
    },
    VenteGeometre: {
      type: "object",
      properties: {
        numero_compte: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
        },
        nom_compte: { type: "string", example: "Geometre Test" },
        telephone_compte: { type: "string", example: "0344980508" },
        date_affectation: {
          type: "string",
          format: "date-time",
          nullable: true,
          example: "2026-11-05T10:00:00.000Z",
        },
      },
    },
    VenteGeometreOption: {
      type: "object",
      required: ["numero_compte", "nom_compte"],
      properties: {
        numero_compte: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
        },
        nom_compte: { type: "string", example: "Geometre Test" },
        telephone_compte: { type: "string", example: "0344980508" },
        verifie: { type: "boolean", example: false },
      },
    },
    VenteGeometreDetail: {
      type: "object",
      required: ["numero_vente", "statut", "vendeur", "localisation"],
      properties: {
        numero_vente: { type: "integer", example: 12 },
        statut: ref("VenteStatut"),
        vendeur: {
          type: "object",
          properties: {
            nom_compte: { type: "string", example: "Vendeur Test" },
            telephone_compte: { type: "string", example: "0344980505" },
          },
        },
        localisation: ref("VenteLocalisation"),
      },
    },
    VenteGeometreAssignRequest: {
      type: "object",
      required: ["numero_geometre"],
      properties: {
        numero_geometre: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
        },
      },
    },
    VenteStatutUpdate: {
      type: "object",
      required: ["statut"],
      properties: {
        statut: {
          type: "string",
          enum: ["approuvee", "refusee"],
          example: "approuvee",
          description:
            "Nouveau statut du dossier. `approuvee` uniquement depuis `leve_recu`, `refusee` depuis `en_attente` ou `leve_recu`.",
        },
        motif: {
          type: "string",
          nullable: true,
          example: "Documents non conformes.",
          description: "Motif obligatoire en cas de refus.",
        },
        commentaire: {
          type: "string",
          nullable: true,
          deprecated: true,
          example: "Documents non conformes.",
          description: "Alias historique de `motif`.",
        },
      },
    },
    VenteHistorique: {
      type: "object",
      required: ["action", "created_at"],
      properties: {
        numero_historique: { type: "integer", example: 42 },
        action: {
          type: "string",
          enum: [
            "depot",
            "affectation",
            "leve",
            "leve_correction",
            "refus",
            "refus_auto",
            "approbation",
          ],
          example: "leve",
        },
        ancien_statut: {
          type: "string",
          nullable: true,
          example: "geometre_affecte",
        },
        nouveau_statut: {
          type: "string",
          nullable: true,
          example: "leve_recu",
        },
        motif: {
          type: "string",
          nullable: true,
          example: null,
        },
        created_at: {
          type: "string",
          format: "date-time",
          example: "2026-11-05T10:15:00.000Z",
        },
        acteur: {
          type: "object",
          nullable: true,
          properties: {
            numero_compte: { type: "string", format: "uuid" },
            nom_compte: { type: "string", nullable: true },
            telephone_compte: { type: "string", nullable: true },
          },
        },
      },
    },
    VenteDocument: {
      type: "object",
      required: ["type_document", "nom_original_document", "url"],
      properties: {
        type_document: {
          type: "string",
          enum: [
            "notoriete",
            "cin_recto",
            "cin_verso",
            "certificat_situation_juridique",
            "plan_topographique",
            "photo_terrain",
            "copie_certificat_foncier",
          ],
          example: "notoriete",
        },
        nom_original_document: {
          type: "string",
          maxLength: 255,
          example: "notoriete.pdf",
        },
        mime_document: {
          type: "string",
          example: "application/pdf",
        },
        taille_document: {
          type: "integer",
          minimum: 0,
          example: 245760,
        },
        created_at_document: {
          type: "string",
          format: "date-time",
          example: "2026-11-05T09:30:00.000Z",
        },
        url: {
          type: "string",
          example: "/api/vente/12/documents/notoriete",
          description: "Route de lecture du document (image ou PDF).",
        },
      },
    },
    VenteParcelle: {
      type: "object",
      required: ["numero_parcelle", "code_statut", "geom_parcelle"],
      properties: {
        numero_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/numero_parcelle",
        },
        prix_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/prix_parcelle",
        },
        superficie_calculee_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/superficie_calculee_parcelle",
        },
        superficie_declaree_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/superficie_declaree_parcelle",
        },
        superficie_geodesique: {
          type: "number",
          nullable: true,
          example: 771.13,
          description: "Surface calculee avec ST_Area(geom::geography).",
        },
        statut_juridique_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/statut_juridique_parcelle",
        },
        reference_titre_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/reference_titre_parcelle",
        },
        methode_leve_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/methode_leve_parcelle",
        },
        precision_cm_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/precision_cm_parcelle",
        },
        date_leve_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/date_leve_parcelle",
        },
        litige_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/litige_parcelle",
        },
        code_statut: {
          $ref: "#/components/schemas/Parcelle/properties/code_statut",
        },
        libelle_statut: {
          $ref: "#/components/schemas/Statut/properties/libelle_statut",
        },
        couleur_statut: {
          $ref: "#/components/schemas/Statut/properties/couleur_statut",
        },
        geom_parcelle: { $ref: "#/components/schemas/GeoJsonMultiPolygon" },
      },
    },
    Vente: {
      type: "object",
      required: [
        "numero_vente",
        "numero_compte",
        "statut",
        "vendeur",
        "localisation",
        "declaration",
        "engagements",
        "documents",
      ],
      properties: {
        numero_vente: {
          type: "integer",
          example: 12,
          description: "Identifiant du dossier de vente.",
        },
        numero_parcelle: {
          type: "string",
          nullable: true,
          maxLength: 30,
          example: null,
          description:
            "Reference de la parcelle rattachee. `null` tant que le geometre n'a pas renseigne la parcelle.",
        },
        numero_compte: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
          description: "Compte vendeur (`compte.numero_compte`).",
        },
        statut: ref("VenteStatut"),
        vendeur: ref("VenteVendeur"),
        localisation: ref("VenteLocalisation"),
        declaration: ref("VenteDeclaration"),
        engagements: ref("VenteEngagements"),
        geometre: {
          allOf: [ref("VenteGeometre")],
          nullable: true,
          description: "Geometre affecte au dossier, `null` avant affectation.",
        },
        commentaire_admin: {
          type: "string",
          nullable: true,
          example: null,
          description: "Motif d'approbation ou de refus saisi par l'administrateur.",
        },
        created_at_vente: {
          type: "string",
          format: "date-time",
          example: "2026-11-05T09:30:00.000Z",
        },
        updated_at_vente: {
          type: "string",
          format: "date-time",
          example: "2026-11-05T09:30:00.000Z",
        },
        parcelle: {
          allOf: [ref("VenteParcelle")],
          nullable: true,
          description: "Parcelle rattachee, `null` avant le leve du geometre.",
        },
        historique: {
          type: "array",
          items: ref("VenteHistorique"),
          description: "Journal des transitions du dossier.",
        },
        documents: {
          type: "array",
          items: ref("VenteDocument"),
          minItems: 4,
          maxItems: 5,
        },
      },
    },
    VenteListItem: {
      type: "object",
      required: ["numero_vente", "statut", "vendeur", "localisation", "declaration"],
      properties: {
        numero_vente: { type: "integer", example: 12 },
        numero_parcelle: {
          type: "string",
          nullable: true,
          maxLength: 30,
          example: null,
        },
        numero_compte: {
          type: "string",
          format: "uuid",
          example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748",
        },
        statut: ref("VenteStatut"),
        vendeur: ref("VenteVendeur"),
        localisation: ref("VenteLocalisation"),
        declaration: ref("VenteDeclaration"),
        created_at_vente: {
          type: "string",
          format: "date-time",
          example: "2026-11-05T09:30:00.000Z",
        },
        parcelle: {
          type: "object",
          nullable: true,
          description: "Parcelle rattachee, `null` avant le leve du geometre.",
          properties: {
            numero_parcelle: {
              $ref: "#/components/schemas/Parcelle/properties/numero_parcelle",
            },
            prix_parcelle: {
              $ref: "#/components/schemas/Parcelle/properties/prix_parcelle",
            },
            superficie_calculee_parcelle: {
              $ref: "#/components/schemas/Parcelle/properties/superficie_calculee_parcelle",
            },
            superficie_declaree_parcelle: {
              $ref: "#/components/schemas/Parcelle/properties/superficie_declaree_parcelle",
            },
            code_statut: {
              $ref: "#/components/schemas/Parcelle/properties/code_statut",
            },
            libelle_statut: {
              $ref: "#/components/schemas/Statut/properties/libelle_statut",
            },
            couleur_statut: {
              $ref: "#/components/schemas/Statut/properties/couleur_statut",
            },
          },
        },
      },
    },
    TerrainPreviewFeature: {
      type: "object",
      required: ["index", "label", "geometry"],
      properties: {
        index: {
          type: "integer",
          minimum: 0,
          example: 0,
          description: "Index a renvoyer dans `feature_index` a la creation.",
        },
        label: { type: "string", example: "Parcelle 1" },
        geometry: { $ref: "#/components/schemas/GeoJsonMultiPolygon" },
        properties: {
          type: "object",
          additionalProperties: true,
          description: "Proprietes GeoJSON d'origine, conservees telles quelles.",
        },
        superficie_calculee: {
          type: "number",
          nullable: true,
          example: 1487.32,
          description: "Surface en m2, calculee par PostGIS en EPSG:29702.",
        },
        superficie_declaree: {
          type: "number",
          nullable: true,
          example: 1500,
          description: "Valeur trouvee dans les proprietes (`Superficie`, `surface`, `area`).",
        },
        prix_suggere: {
          type: "number",
          nullable: true,
          example: 35000000,
          description: "Valeur trouvee dans les proprietes (`Prix`, `price`).",
        },
        nombre_points: { type: "integer", minimum: 0, example: 5 },
      },
    },
    TerrainPreview: {
      type: "object",
      required: ["source", "featureCount", "features"],
      properties: {
        source: {
          type: "string",
          example: "Tany.mg/qgis2web/data/Terrain.js",
          description: "Fichier ou entree d'archive effectivement lu.",
        },
        featureCount: { type: "integer", minimum: 1, example: 10 },
        features: {
          type: "array",
          items: ref("TerrainPreviewFeature"),
        },
      },
    },
    VenteCreateRequest: {
      type: "object",
      required: [
        "cin_vendeur",
        "qualite_vendeur",
        "code_region",
        "code_commune",
        "code_fokontany",
        "prix_parcelle",
        "statut_foncier",
        "engagement_honneur",
        "engagement_verification",
        "engagement_presence",
        "document_certificatSituationJuridique",
      ],
      properties: {
        cin_vendeur: {
          type: "string",
          pattern: "^[0-9]{12}$",
          example: "101000123456",
          description: "Numero de carte d'identite du vendeur, 12 chiffres.",
        },
        qualite_vendeur: {
          type: "string",
          enum: ["proprietaire", "heritier", "mandataire", "societe"],
          example: "proprietaire",
        },
        code_region: {
          type: "string",
          maxLength: 10,
          example: "MG11",
          description: "Code officiel de la region.",
        },
        code_commune: {
          type: "string",
          maxLength: 20,
          example: "MG11107019",
          description: "Code officiel de la commune, rattachee a la region.",
        },
        code_fokontany: {
          type: "string",
          maxLength: 20,
          example: "MG11107019004",
          description: "Code officiel du fokontany, rattache a la commune.",
        },
        lieu_dit: {
          type: "string",
          maxLength: 255,
          nullable: true,
          example: "Ambohimanga",
        },
        prix_parcelle: {
          type: "number",
          minimum: 0,
          exclusiveMinimum: true,
          example: 35000000,
          description: "Prix declare, strictement superieur a 0.",
        },
        superficie_declaree_parcelle: {
          type: "number",
          minimum: 0,
          nullable: true,
          example: 1500,
          description: "Surface declaree en m2, avant le leve du geometre.",
        },
        litige_parcelle: { type: "boolean", default: false },
        statut_foncier: {
          type: "string",
          enum: ["titre_immacule", "cadastre", "non_titre_certificat", "autre"],
          example: "titre_immacule",
        },
        duplicata_titre: {
          type: "boolean",
          default: false,
          description:
            "Si `true`, `document_copieCertificatFoncier` devient obligatoire.",
        },
        engagement_honneur: {
          type: "boolean",
          enum: [true],
          description: "Doit etre `true`.",
        },
        engagement_verification: {
          type: "boolean",
          enum: [true],
          description: "Doit etre `true`.",
        },
        engagement_presence: {
          type: "boolean",
          enum: [true],
          description: "Doit etre `true`.",
        },
        document_notoriete: { type: "string", format: "binary" },
        document_certificatSituationJuridique: { type: "string", format: "binary" },
        document_planTopographique: { type: "string", format: "binary" },
        document_photoTerrain: { type: "string", format: "binary" },
        document_copieCertificatFoncier: {
          type: "string",
          format: "binary",
          description: "Obligatoire si `duplicata_titre` vaut `true`.",
        },
      },
    },
    VenteEnvelope: envelope(ref("Vente")),
    VenteListEnvelope: envelope(ref("VenteListItem"), true),
    TerrainPreviewEnvelope: envelope(ref("TerrainPreview")),

    ParcelleEnvelope: envelope(ref("Parcelle")),
    ParcelleListEnvelope: envelope(ref("Parcelle"), true),
    ParcelleListItem: {
      type: "object",
      description:
        "Ligne de la liste paginée, sans géométrie. Les colonnes `NUMERIC` restent des chaînes côté node-postgres.",
      required: [
        "numero_parcelle",
        "code_statut",
        "libelle_statut",
        "couleur_statut",
      ],
      properties: {
        numero_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/numero_parcelle",
        },
        region: {
          type: "string",
          nullable: true,
          example: "Analamanga",
          description:
            "Région couvrant la parcelle. `null` quand la parcelle est hors des zones administratives seedées.",
        },
        commune: {
          type: "string",
          nullable: true,
          example: "Antananarivo Atsimondrano",
        },
        fokontany: {
          type: "string",
          nullable: true,
          example: "Antanety II",
        },
        prix_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/prix_parcelle",
        },
        superficie_calculee_parcelle: {
          $ref: "#/components/schemas/Parcelle/properties/superficie_calculee_parcelle",
        },
        code_statut: {
          $ref: "#/components/schemas/Parcelle/properties/code_statut",
        },
        libelle_statut: {
          $ref: "#/components/schemas/Statut/properties/libelle_statut",
        },
        couleur_statut: {
          $ref: "#/components/schemas/Statut/properties/couleur_statut",
        },
      },
    },
    PaginationMeta: {
      type: "object",
      required: ["page", "limit", "total", "totalPages"],
      properties: {
        page: { type: "integer", minimum: 1, example: 1 },
        limit: { type: "integer", minimum: 1, maximum: 50, example: 10 },
        total: {
          type: "integer",
          minimum: 0,
          example: 5,
          description: "Nombre total de parcelles correspondant aux filtres.",
        },
        totalPages: { type: "integer", minimum: 0, example: 1 },
      },
    },
    ParcelleListPageEnvelope: {
      type: "object",
      required: ["message", "data", "meta"],
      properties: {
        message: {
          type: "string",
          example: "parcelles fetched successfully",
        },
        data: {
          type: "array",
          items: ref("ParcelleListItem"),
        },
        meta: ref("PaginationMeta"),
      },
    },
    EnvironnementEnvelope: envelope(ref("Environnement")),
    EnvironnementListEnvelope: envelope(ref("Environnement"), true),
    StatutEnvelope: envelope(ref("Statut")),
    StatutListEnvelope: envelope(ref("Statut"), true),
    FournirEnvelope: envelope(ref("Fournir")),
    FournirListEnvelope: envelope(ref("Fournir"), true),
    CompteEnvelope: envelope(ref("Compte")),
    CompteListEnvelope: envelope(ref("Compte"), true),
    LoginEnvelope: envelope(ref("AuthSession")),
  },

  parameters: {
    ParcelleId: {
      in: "path",
      name: "id",
      required: true,
      description: "Numéro de la parcelle.",
      schema: { type: "string", maxLength: 30, example: "PARC-TEST-001" },
    },
    EnvironnementId: {
      in: "path",
      name: "id",
      required: true,
      description: "Identifiant de l'environnement.",
      schema: { type: "integer", example: 1 },
    },
    StatutCode: {
      in: "path",
      name: "id",
      required: true,
      description: "Code du statut.",
      schema: { type: "string", maxLength: 20, example: "disponible" },
    },
    CompteId: {
      in: "path",
      name: "id",
      required: true,
      description: "Identifiant UUID du compte.",
      schema: { type: "string", format: "uuid", example: "22dffaf2-1c7c-44ef-aeef-32f2fa9f8748" },
    },
    FournirParcelle: {
      in: "path",
      name: "numero_parcelle",
      required: true,
      description: "Numéro de la parcelle (première moitié de la clé).",
      schema: { type: "string", maxLength: 30, example: "PARC-TEST-001" },
    },
    FournirEnvironnement: {
      in: "path",
      name: "numero_environnement",
      required: true,
      description: "Identifiant de l'environnement (seconde moitié de la clé).",
      schema: { type: "integer", example: 1 },
    },
    VenteId: {
      in: "path",
      name: "id",
      required: true,
      description: "Identifiant du dossier de vente.",
      schema: { type: "integer", example: 12 },
    },
    VenteDocumentType: {
      in: "path",
      name: "type",
      required: true,
      description: "Type de document de vente.",
      schema: {
        type: "string",
        enum: [
          "notoriete",
          "cin_recto",
          "cin_verso",
          "certificat_situation_juridique",
          "plan_topographique",
          "photo_terrain",
          "copie_certificat_foncier",
        ],
      },
    },
    OrderDir: {
      in: "query",
      name: "orderDir",
      required: false,
      description: "Sens du tri. Toute valeur autre que `desc` produit un tri ascendant.",
      schema: { type: "string", enum: ["asc", "desc"], default: "asc" },
    },
    OrderByParcelle: {
      in: "query",
      name: "orderBy",
      required: false,
      description:
        "Colonne de tri. Une colonne non autorisée retombe sur `numero_parcelle`.",
      schema: {
        type: "string",
        enum: ["numero_parcelle", "prix_parcelle", "code_statut", "created_at_parcelle"],
      },
    },
    OrderByEnvironnement: {
      in: "query",
      name: "orderBy",
      required: false,
      description: "Colonne de tri. Une colonne non autorisée est ignorée silencieusement.",
      schema: {
        type: "string",
        enum: ["numero_environnement", "nom_environnement", "categorie_environnement", "type_environnement"],
      },
    },
    OrderByStatut: {
      in: "query",
      name: "orderBy",
      required: false,
      description: "Colonne de tri. Une colonne non autorisée est ignorée silencieusement.",
      schema: { type: "string", enum: ["code_statut", "libelle_statut"] },
    },
  },

  responses: {
    BadRequest: {
      description:
        "Corps de requête invalide. Le message d'erreur précise le champ ou la contrainte en cause.",
      content: {
        "application/json": { schema: { $ref: "#/components/schemas/Error" } },
      },
    },
    NotFound: {
      description: "Ressource introuvable.",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: { error: "parcelle not found" },
        },
      },
    },
    InternalError: {
      description:
        "Erreur serveur : base indisponible, violation de contrainte (doublon, clé étrangère) ou géométrie invalide. Aucun détail interne n'est exposé.",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: { error: "internal server error" },
        },
      },
    },
    Unauthorized: {
      description:
        "Identifiants invalides, jeton absent, invalide ou expiré. Le message reste volontairement identique pour un numero inconnu et un mot de passe faux.",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: { error: "Numéro ou mot de passe incorrect." },
        },
      },
    },
    Forbidden: {
      description: "Le jeton est valide mais le rôle du compte n'autorise pas l'action.",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: { error: "Accès refusé pour ce rôle." },
        },
      },
    },
  },
};

export default components;
