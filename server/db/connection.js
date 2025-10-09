import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

export const db = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',   // XAMPP par défaut
  password: process.env.DB_PASS || '',   // vide si tu n’as rien mis
  database: process.env.DB_NAME || 'neuralinked',
  waitForConnections: true,
  connectionLimit: 10,
});
