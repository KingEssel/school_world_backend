const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { student_id, class_id, status } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["i.school_id = ?"];
    const params = [schoolId];

    if (student_id) {
      filters.push("i.student_id = ?");
      params.push(student_id);
    }
    if (class_id) {
      filters.push("i.class_id = ?");
      params.push(class_id);
    }
    if (status) {
      filters.push("i.status = ?");
      params.push(status);
    }

    const [rows] = await db.query(
      `SELECT
          i.*,
          CONCAT_WS(' ', s.first_name, s.middle_name, s.surname) AS student_name,
          c.name AS class_name
       FROM incidents i
       LEFT JOIN students s
         ON s.id = i.student_id
        AND s.school_id = i.school_id
       LEFT JOIN classes c
         ON c.id = i.class_id
        AND c.school_id = i.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY i.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET /api/incidents error:", error);
    return res.status(500).json({ message: "Failed to fetch incidents" });
  }
});

module.exports = router;
