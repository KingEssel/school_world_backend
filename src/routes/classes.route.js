const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");

router.get("/", requireAuth, async (req, res) => {
  try {
    const schoolId = req.user?.school_id;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const [rows] = await db.query(
      `SELECT id, name, level
       FROM classes
       WHERE school_id = ?
       ORDER BY id ASC`,
      [schoolId]
    );

    return res.json(rows);
  } catch (error) {
    console.error("GET /api/classes error:", error);
    return res.status(500).json({ message: "Failed to fetch classes" });
  }
});

module.exports = router;
