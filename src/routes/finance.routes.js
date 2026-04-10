const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/fees", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { academic_year_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["cf.school_id = ?"];
    const params = [schoolId];

    if (academic_year_id) {
      filters.push("cf.academic_year_id = ?");
      params.push(academic_year_id);
    }

    const [rows] = await db.query(
      `SELECT
          cf.id,
          cf.class_id,
          c.name AS class_name,
          cf.academic_year_id,
          ay.name AS academic_year_name,
          cf.term,
          cf.amount,
          cf.created_at,
          NULL AS updated_at
       FROM class_fees cf
       LEFT JOIN classes c
         ON c.id = cf.class_id
        AND c.school_id = cf.school_id
       LEFT JOIN academic_years ay
         ON ay.id = cf.academic_year_id
        AND ay.school_id = cf.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY cf.created_at DESC, cf.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Finance tables are not migrated yet" });
    }
    console.error("GET /api/finance/fees error:", error);
    return res.status(500).json({ message: "Failed to fetch fees" });
  }
});

module.exports = router;
