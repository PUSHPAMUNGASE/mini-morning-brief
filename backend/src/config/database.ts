
import { Pool } from "pg";
import dotenv from "dotenv";

// Load root environment variables (Neon configuration)
dotenv.config({ path: "../.env" });

// Also load backend-local environment variables
dotenv.config({ path: ".env", override: true });

console.log(
    "DATABASE_URL available:",
    Boolean(process.env.DATABASE_URL)
);


const databaseUrl = process.env.DATABASE_URL;

export const pool = new Pool(
    databaseUrl
        ? {
              // Neon PostgreSQL
              connectionString: databaseUrl,
              ssl: { rejectUnauthorized: true }
          }
        : {
              // Local PostgreSQL / Docker
              user: process.env.DB_USER,
              host: process.env.DB_HOST,
              database: process.env.DB_NAME,
              password: process.env.DB_PASSWORD,
              port: Number(process.env.DB_PORT)
          }
);
