const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/records", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { student_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["wr.school_id = ?"];
    const params = [schoolId];

    if (student_id) {
      filters.push("wr.student_id = ?");
      params.push(student_id);
    }

    const [rows] = await db.query(
      `SELECT
          wr.id,
          wr.student_id,
          CONCAT_WS(' ', s.first_name, s.middle_name, s.surname) AS student_name,
          wr.record_date,
          wr.category,
          wr.notes,
          wr.status,
          wr.created_at
       FROM wellness_records wr
       LEFT JOIN students s
         ON s.id = wr.student_id
        AND s.school_id = wr.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY wr.record_date DESC, wr.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET /api/wellness/records error:", error);
    return res.status(500).json({ message: "Failed to fetch wellness records" });
  }
});

module.exports = router;
