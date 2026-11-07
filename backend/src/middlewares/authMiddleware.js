/**
 * Vérification du jeton JWT pour les routes protegees.
 *
 * Le jeton est lu dans l'en-tete `Authorization: Bearer <token>` et pose
 * `req.auth = { numero_compte, role_compte }` apres verification.
 */
import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "Jeton d'authentification manquant." });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error("JWT_SECRET n'est pas configuré côté serveur.");
    return res.status(500).json({ error: "internal server error" });
  }

  try {
    const payload = jwt.verify(token, secret);
    const numero = payload.sub;

    if (!numero || typeof numero !== "string") {
      return res.status(401).json({ error: "Jeton invalide." });
    }

    req.auth = { numero_compte: numero, role_compte: payload.role };
    return next();
  } catch {
    return res.status(401).json({ error: "Jeton invalide ou expiré." });
  }
}

/**
 * Restreint une route aux rôles indiqués. À utiliser après `requireAuth`.
 *
 * @param {...string} allowedRoles Codes de rôle autorisés (ex. "ADMIN").
 * @returns {import("express").RequestHandler}
 */
export function requireRole(...allowedRoles) {
  const allowed = new Set(allowedRoles.map((role) => String(role).toUpperCase()));

  return function requireRoleMiddleware(req, res, next) {
    if (!req.auth) {
      return res.status(401).json({ error: "Authentification requise." });
    }

    const role = String(req.auth.role_compte ?? "").toUpperCase();

    if (!allowed.has(role)) {
      return res.status(403).json({ error: "Accès refusé pour ce rôle." });
    }

    return next();
  };
}
