const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { class_id, academic_year_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["s.school_id = ?", "s.status = 'alumni'"];
    const params = [schoolId];

    if (class_id) {
      filters.push("s.class_id = ?");
      params.push(class_id);
    }

    if (academic_year_id) {
      filters.push("s.academic_year_id = ?");
      params.push(academic_year_id);
    }

    const [rows] = await db.query(
      `SELECT
          s.id,
          s.admission_number,
          s.first_name,
          s.middle_name,
          s.surname,
          CONCAT_WS(' ', s.first_name, s.middle_name, s.surname) AS full_name,
          s.gender,
          s.class_id,
          c.name AS class_name,
          s.academic_year_id,
          ay.name AS academic_year_name,
          s.parent_name,
          s.parent_phone,
          s.parent_email,
          s.created_at
       FROM students s
       LEFT JOIN classes c
         ON c.id = s.class_id
        AND c.school_id = s.school_id
       LEFT JOIN academic_years ay
         ON ay.id = s.academic_year_id
        AND ay.school_id = s.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY s.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET /api/alumni-records error:", error);
    return res.status(500).json({ message: "Failed to fetch alumni records" });
  }
});

module.exports = router;
