require("dotenv").config();
const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("✅ Database connection established");
  } catch (error) {
    console.error("❌ Database connection failed");
    console.error(`   ${error.code || "DB_ERROR"}: ${error.message}`);
    console.error("   Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME in .env");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✅ Backend running on http://localhost:${PORT}`);
  });
}

startServer();
