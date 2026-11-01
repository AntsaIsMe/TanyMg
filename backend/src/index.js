import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import fs from 'fs'
import { fileURLToPath } from 'url';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger.js';

// Chargement des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
// Adresse affichée dans les logs et utilisée par Swagger UI (repli sur localhost).
const HOST = process.env.DB_HOST || 'localhost';

// --- Middlewares de Sécurité et Utilitaires ---
app.use(cors());   
app.use(morgan('dev')); // Affiche les logs des requêtes dans le terminal
app.use(express.json()); // Permet de lire le format JSON dans req.body

// --- Routes de Test ---
app.get('/', (req, res) => {
  res.json({ message: "Votre backend Node.js + PostgreSQL/PostGIS est sécurisé et opérationnel !" });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const routesDir = path.join(__dirname, 'routes');

if (fs.existsSync(routesDir)) {
  fs.readdirSync(routesDir).forEach(async (file) => {
    if (file.endsWith('Routes.js')) {
        const route = await import(`./routes/${file}`)
        const routeName = file.replace('Routes.js', '').toLocaleLowerCase()

        app.use(`/api/${routeName}`, route.default)
    }
  })
}

// --- Documentation OpenAPI (Swagger UI) ---
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'TanyMG API',
  swaggerOptions: {
    tryItOutEnabled: true,
    displayRequestDuration: true,
    filter: true,
    persistAuthorization: true,
    docExpansion: 'list',
    defaultModelsExpandDepth: 1
  }
}));

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://${HOST}:${PORT}`);
  console.log(`Documentation API (Swagger UI) : http://${HOST}:${PORT}/api-docs`);
  console.log(`Spécification OpenAPI brute  : http://${HOST}:${PORT}/api-docs.json`);
});