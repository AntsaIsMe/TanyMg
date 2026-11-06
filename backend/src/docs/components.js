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
  description:
    "Contrat cible du compte utilisateur. `userController` est actuellement un stub : aucune donnée n'est persistée.",
  required: ["nom_compte", "email_compte", "password_compte", "role_compte"],
  properties: {
    numero_compte: {
      type: "integer",
      readOnly: true,
      example: 1,
    },
    nom_compte: {
      type: "string",
      maxLength: 100,
      example: "Vendeur Test",
    },
    email_compte: {
      type: "string",
      format: "email",
      maxLength: 150,
      example: "vendeur.test@tany.mg",
      description: "Unique.",
    },
    password_compte: {
      type: "string",
      format: "password",
      writeOnly: true,
      minLength: 8,
      example: "test1234",
      description: "Jamais renvoyé par l'API.",
    },
    role_compte: {
      type: "string",
      enum: ["vendeur", "acheteur", "admin", "geometre"],
      example: "vendeur",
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
    Statut: statut,
    Fournir: fournir,
    Compte: compte,
    LoginRequest: {
      type: "object",
      required: ["numero", "password"],
      properties: {
        numero: {
          type: "integer",
          minimum: 1,
          description: "Numéro de compte (`compte.numero_compte`), pas l'e-mail.",
          example: 1,
        },
        password: {
          type: "string",
          format: "password",
          minLength: 1,
          example: "test1234",
        },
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
      description: "Identifiant du compte.",
      schema: { type: "integer", example: 1 },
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
  },
};

export default components;
