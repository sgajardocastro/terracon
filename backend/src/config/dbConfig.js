require('dotenv').config();
const { Client } = require("pg");

const client = new Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'postgres',
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 5432),
});

client
  .connect()
  .then(() => console.log(`Conectado a PostgreSQL (${process.env.DB_USER})`))
  .catch((err) => console.error("Error de conexión PostgreSQL:", err.stack));

module.exports = client;
