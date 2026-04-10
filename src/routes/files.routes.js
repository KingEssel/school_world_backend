const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/student-docs", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { student_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["sd.school_id = ?"];
    const params = [schoolId];

    if (student_id) {
      filters.push("sd.student_id = ?");
      params.push(student_id);
    }

    const [rows] = await db.query(
      `SELECT
          sd.id,
          sd.student_id,
          CONCAT_WS(' ', s.first_name, s.middle_name, s.surname) AS student_name,
          sd.file_name,
          sd.file_url,
          sd.file_type,
          sd.created_at
       FROM student_documents sd
       LEFT JOIN students s
         ON s.id = sd.student_id
        AND s.school_id = sd.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY sd.created_at DESC, sd.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET /api/files/student-docs error:", error);
    return res.status(500).json({ message: "Failed to fetch student docs" });
  }
});

module.exports = router;
