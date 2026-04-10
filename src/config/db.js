const mysql = require("mysql2/promise");

const dbConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME
};

if (!dbConfig.database) {
  throw new Error("DB_NAME is required in .env");
}

if (dbConfig.user === "root" && !dbConfig.password) {
  console.warn("DB_USER is root but DB_PASSWORD is empty. Most MySQL setups require a root password.");
}

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
