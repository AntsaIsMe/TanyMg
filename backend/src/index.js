import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import fs from 'fs'
import { fileURLToPath } from 'url';
import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

// Chargement des variables d'environnement
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --- Configuration Swagger ---
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Tany MG API',
      version: '1.0.0',
      description: 'API de gestion parcellaire pour Tany MG',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Serveur de développement local',
      },
    ],
  },
  // Scan de tous les fichiers .js dans src/docs et src/routes
  apis: ['./src/docs/*.js', './src/routes/*.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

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

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});