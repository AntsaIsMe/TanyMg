# syntax=docker/dockerfile:1

# =============================================================================
# BACKEND TanyMG — Node.js 20 / Express (JavaScript pur, aucune compilation TS)
# "Build Once, Run Anywhere" : aucune configuration n'est figée dans l'image.
# Tout (port, base, secrets) est lu via process.env au démarrage du conteneur,
# donc la même image tourne en dev, staging et prod sans être reconstruite.
# =============================================================================

# -----------------------------------------------------------------------------
# ÉTAPE 1 — Dépendances de production uniquement
# -----------------------------------------------------------------------------
FROM node:20-alpine AS deps
WORKDIR /app

# bcrypt est un module natif : si aucun binaire precompilé ne correspond à la
# plateforme, node-gyp doit compiler. L'outillage reste dans cette étape jetable
# et n'apparaît jamais dans l'image finale.
RUN apk add --no-cache --virtual .build-deps python3 make g++

# Les manifestes sont copiés seuls d'abord : la couche de dépendances reste en
# cache tant que package.json / package-lock.json ne changent pas.
COPY package.json package-lock.json ./

# --omit=dev : nodemon (devDependency) est exclu du conteneur final
# npm ci     : installation déterministe depuis le lockfile
RUN npm ci --omit=dev --no-audit --no-fund

# -----------------------------------------------------------------------------
# ÉTAPE 2 — Image d'exécution minimale
# -----------------------------------------------------------------------------
FROM node:20-alpine AS runtime
WORKDIR /app

# Valeurs PAR DÉFAUT seulement, toutes surchargeables au run (docker run -e)
ENV NODE_ENV=production \
    PORT=3000 \
    NPM_CONFIG_UPDATE_NOTIFIER=false

# Dépendances de production déjà compilées (bcrypt inclus), propriétaire node
COPY --from=deps --chown=node:node /app/node_modules ./node_modules

# package.json est INDISPENSABLE ici : il porte "type": "module" (ESM)
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
# Utilitaires (smoke test, init-db) — retirer cette ligne pour une image minimale
COPY --chown=node:node scripts ./scripts

# multer écrit dans ./uploads (relatif au CWD) : le dossier doit exister et être
# inscriptible par l'utilisateur non-root
RUN mkdir -p /app/uploads && chown -R node:node /app/uploads

# Sécurité : on abandonne root (l'utilisateur node existe déjà, uid 1000)
USER node

# Métadonnée uniquement : le port réel reste piloté par la variable PORT
EXPOSE 3000

# Les fichiers uploadés survivent aux redéploiements via un volume
VOLUME ["/app/uploads"]

# Healthcheck sans installer curl : fetch est natif à partir de Node 18
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Pas de shell intermédiaire : node reçoit SIGTERM directement (docker stop)
CMD ["node", "src/index.js"]
