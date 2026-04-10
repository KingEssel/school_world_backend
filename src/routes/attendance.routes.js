const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const staffAttendanceController = require("../controllers/attendance.controller");

router.use(requireAuth);
router.use(resolveTenant);

router.get("/", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { class_id, date, academic_year_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const filters = ["a.school_id = ?"];
    const params = [schoolId];

    if (class_id) {
      filters.push("a.class_id = ?");
      params.push(class_id);
    }

    if (date) {
      filters.push("a.date = ?");
      params.push(date);
    }

    if (academic_year_id) {
      filters.push("a.academic_year_id = ?");
      params.push(academic_year_id);
    }

    const [rows] = await db.query(
      `SELECT
         a.id,
         a.academic_year_id,
         a.class_id,
         c.name AS class_name,
         a.student_id,
         CONCAT_WS(' ', s.first_name, s.middle_name, s.surname) AS student_name,
         a.date,
         a.status,
         a.remarks,
         a.marked_by,
         a.created_at
       FROM attendance a
       LEFT JOIN students s ON s.id = a.student_id AND s.school_id = a.school_id
       LEFT JOIN classes c ON c.id = a.class_id AND c.school_id = a.school_id
       WHERE ${filters.join(" AND ")}
       ORDER BY a.date DESC, a.id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    console.error("GET /api/attendance error:", error);
    return res.status(500).json({ message: "Failed to fetch attendance" });
  }
});

router.post("/staff", staffAttendanceController.markAttendance);
router.get("/staff", staffAttendanceController.getAttendance);

module.exports = router;
