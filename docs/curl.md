# TanyMG API — tester les routes en ligne de commande

Trois moyens, du plus simple au plus scriptable :

| Moyen | Où | Quand l'utiliser |
|---|---|---|
| Swagger UI | `http://localhost:3000/api-docs` | découverte, `Try it out`, aucun outil à installer |
| `docs/api.http` | VS Code (REST Client) / JetBrains | scénario complet reproductible, variables chaînées |
| `npm run smoke` | terminal | vérifier en une commande que tous les endpoints répondent |
| `curl` / PowerShell | terminal | requête isolée, script, CI |

Prérequis communs :

```bash
cd backend
npm install
node scripts/init-db.js   # crée la base, le schéma et les données de démonstration
npm run dev               # http://localhost:3000
```

> `node scripts/init-db.js` est destructif : il recrée le schéma. Les valeurs de démonstration sont
> `PARC-TEST-001` (parcelle), `1` (environnement), `disponible` (statut), `1` (compte).

---

## Windows PowerShell

`curl` est un alias de `Invoke-WebRequest` : préférez `curl.exe` (le vrai binaire fourni avec Windows 10+)
ou `Invoke-RestMethod`.

```powershell
$base = "http://localhost:3000"

# Santé
Invoke-RestMethod "$base/"

# Liste des parcelles
Invoke-RestMethod "$base/api/parcelle" | ConvertTo-Json -Depth 10

# Tri
Invoke-RestMethod "$base/api/parcelle?orderBy=prix_parcelle&orderDir=desc"

# Une parcelle
Invoke-RestMethod "$base/api/parcelle/PARC-TEST-001"

# Création (ConvertTo-Json convertit l'objet en corps JSON)
$body = @{
  numero_parcelle            = "PARC-PS-001"
  geom_parcelle              = @{
    type        = "MultiPolygon"
    coordinates = @(
      ,@(
        ,@(
          ,@(156.819053051956644, -46.798503926446053)
          ,@(156.818426517139102, -46.798284451350135)
          ,@(156.818099515685077, -46.797521191583741)
          ,@(156.819235488426358, -46.797592509282531)
          ,@(156.819790523028189, -46.798173082800361)
          ,@(156.819053051956644, -46.798503926446053)
        )
      )
    )
  }
  superficie_declaree_parcelle = 1500
  prix_parcelle               = 25000000
  statut_juridique_parcelle   = "titre"
  methode_leve_parcelle       = "gnss"
  code_statut                 = "disponible"
  numero_compte               = 1
} | ConvertTo-Json -Depth 10

Invoke-RestMethod "$base/api/parcelle" -Method Post -ContentType "application/json" -Body $body

# Mise à jour
Invoke-RestMethod "$base/api/parcelle/PARC-PS-001" -Method Put `
  -ContentType "application/json" -Body '{"prix_parcelle":2000}'

# Suppression
Invoke-RestMethod "$base/api/parcelle/PARC-PS-001" -Method Delete

# Voir le code HTTP d'une erreur (sinon Invoke-RestMethod lève une exception)
try {
  Invoke-RestMethod "$base/api/parcelle/INCONNUE"
} catch {
  $_.Exception.Response.StatusCode.value__   # 404
}
```

> Astuce : en PowerShell, `@{...} | ConvertTo-Json` suffit pour un objet plat, mais les tableaux
> imbriqués (coordonnées GeoJSON) demandent `-Depth 10` et la virgule en tête de ligne (`,@(`).

---

## curl (bash, macOS, Linux, Git Bash, WSL)

```bash
BASE=http://localhost:3000

# Santé
curl -s $BASE/ | jq .

# Liste
curl -s $BASE/api/parcelle | jq .

# Tri
curl -s "$BASE/api/parcelle?orderBy=prix_parcelle&orderDir=desc" | jq .

# Une ressource
curl -s $BASE/api/parcelle/PARC-TEST-001 | jq .

# Création — le corps GeoJSON est passé en heredoc pour rester lisible
curl -s -X POST $BASE/api/parcelle \
  -H "Content-Type: application/json" \
  -d @- <<'JSON' | jq .
{
  "numero_parcelle": "PARC-CURL-001",
  "geom_parcelle": {
    "type": "MultiPolygon",
    "coordinates": [[[
      [156.819053051956644, -46.798503926446053],
      [156.818426517139102, -46.798284451350135],
      [156.818099515685077, -46.797521191583741],
      [156.819235488426358, -46.797592509282531],
      [156.819790523028189, -46.798173082800361],
      [156.819053051956644, -46.798503926446053]
    ]]]
  },
  "superficie_declaree_parcelle": 1500,
  "prix_parcelle": 25000000,
  "statut_juridique_parcelle": "titre",
  "methode_leve_parcelle": "gnss",
  "code_statut": "disponible",
  "numero_compte": 1
}
JSON

# Mise à jour partielle
curl -s -X PUT $BASE/api/parcelle/PARC-CURL-001 \
  -H "Content-Type: application/json" \
  -d '{"prix_parcelle":2000,"code_statut":"reserve"}' | jq .

# Relation parcelle ↔ environnement
curl -s -X POST $BASE/api/fournir \
  -H "Content-Type: application/json" \
  -d '{"numero_parcelle":"PARC-CURL-001","numero_environnement":1,"distance_fournir":15.5}' | jq .

# Suppression (dans l'ordre des clés étrangères)
curl -s -X DELETE $BASE/api/fournir/PARC-CURL-001/1 | jq .
curl -s -X DELETE $BASE/api/parcelle/PARC-CURL-001 | jq .
```

### Voir le code HTTP et les en-têtes

```bash
curl -i -s $BASE/api/parcelle/INCONNUE
# HTTP/1.1 404 Not Found
# { "error": "parcelle not found" }
```

### Cas d'erreur à connaître

```bash
# 400 — géométrie d'un autre type que MultiPolygon
curl -s -X POST $BASE/api/parcelle -H "Content-Type: application/json" \
  -d '{"numero_parcelle":"BAD","geom_parcelle":{"type":"Polygon","coordinates":[]},
       "statut_juridique_parcelle":"titre","methode_leve_parcelle":"gnss",
       "code_statut":"disponible","numero_compte":1}'
# { "error": "geometry type must be MultiPolygon" }

# 400 — corps de mise à jour vide
curl -s -X PUT $BASE/api/parcelle/PARC-TEST-001 -H "Content-Type: application/json" -d '{}'
# { "error": "no fields to update" }

# 404 — ressource absente
curl -s $BASE/api/statut/inconnu
# { "error": "statut not found" }
```

---

## Vérification globale en une commande

```bash
cd backend
npm run smoke
```

Sortie attendue : une ligne `✅` par vérification, puis `N/N vérifications réussies`.
Le script crée ses propres statut/environnement/parcelle (préfixe `SMK`), les supprime à la fin,
et valide aussi la spec OpenAPI (`GET /api-docs.json`). Codes de sortie : `0` succès, `1` échec —
utilisable directement en CI.

Options :

| Variable | Défaut | Rôle |
|---|---|---|
| `SMOKE_BASE_URL` | `http://localhost:$PORT` | cible du test |
| `SMOKE_NUMERO_COMPTE` | `1` | compte propriétaire utilisé pour créer la parcelle |

---

## Pièges fréquents

- **`ECONNREFUSED`** : le serveur n'est pas lancé (`npm run dev`).
- **`500 internal server error` sur toute la base** : PostgreSQL/PostGIS n'est pas démarré ou la base n'est pas
  initialisée (`node scripts/init-db.js`).
- **`500` à la création d'une parcelle** : `numero_compte` inexistant (clé étrangère) ou `code_statut` inconnu.
- **`500` au lieu de `409`** sur un doublon : les contrôleurs ne traduisent pas les violations de contrainte,
  elles remontent en erreur générique.
- **`404` sur `/api-docs`** : le serveur lancé n'est pas cette version du code.
- **`$'...'` en PowerShell** : le heredoc bash n'existe pas, utilisez `@'...'@` et `curl.exe`.
