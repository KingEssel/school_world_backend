function getModels() {
  try {
    return require("../../models");
  } catch (err) {
    if (err.code === "MODULE_NOT_FOUND" && String(err.message || "").includes("sequelize")) {
      return null;
    }
    throw err;
  }
}

function ensureModelsOr503(res) {
  const db = getModels();
  if (!db) {
    res.status(503).json({ message: "Sequelize runtime unavailable. Install dependencies and restart." });
    return null;
  }
  return db;
}

module.exports = { getModels, ensureModelsOr503 };
