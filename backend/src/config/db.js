import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

// Configuration dynamique : utilise DATABASE_URL en priorité (Render), sinon les variables séparées
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false, // Indispensable pour Render
      },
      connectionTimeoutMillis: 5000,
      max: 10,
    }
  : {
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "tany_mg",
      port: Number(process.env.DB_PORT) || 5432,
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
      connectionTimeoutMillis: 5000,
      max: 10,
    };

const pool = new pg.Pool(poolConfig);

async function testConnection() {
  try {
    const client = await pool.connect();
    console.log("Connexion à la base de données réussie !");
    client.release();
  } catch (error) {
    console.error("Impossible de se connecter à la base de données :", error.message);
  }
}

testConnection();

export default pool;