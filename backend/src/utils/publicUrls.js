/**
 * URL publique de l'API : logs de démarrage et documentation OpenAPI.
 *
 * À ne pas confondre avec DB_HOST, qui est l'hôte PostgreSQL et n'a aucune
 * raison d'être exposé au client (dans un conteneur, DB_HOST vaut par exemple
 * "postgres", ce qui produit une URL injoignable).
 */
export function getPublicBaseUrl({ port = process.env.PORT || 3000 } = {}) {
  const explicit = (process.env.PUBLIC_API_URL || "").trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  return `http://localhost:${port}`;
}

/**
 * Entrées `servers[]` de la spec OpenAPI.
 *
 * Sans PUBLIC_API_URL, on renvoie une URL relative : Swagger UI la résout
 * contre l'origine de la page, ce qui reste correct derrière un proxy, un
 * tunnel ou dans un conteneur.
 */
export function getSwaggerServers({ port = process.env.PORT || 3000 } = {}) {
  const explicit = (process.env.PUBLIC_API_URL || "").trim().replace(/\/+$/, "");
  if (explicit) {
    return [
      { url: explicit, description: "Serveur public (PUBLIC_API_URL)" },
      { url: "/", description: "Origine de cette page" },
    ];
  }
  return [{ url: "/", description: "Origine de cette page" }];
}
