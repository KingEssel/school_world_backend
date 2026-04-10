const pool = require("../config/db");

async function safeCount(query, args = []) {
  try {
    const [rows] = await pool.query(query, args);
    return rows?.[0]?.total || 0;
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return 0;
    }
    throw err;
  }
}

exports.getDashboardSummary = async (req, res) => {
  try {
    const role = String(req.user?.role || "").toLowerCase();
    const schoolId = req.schoolId;

    if (role !== "super_admin" && !schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const studentsQuery = role === "super_admin"
      ? "SELECT COUNT(*) AS total FROM students"
      : "SELECT COUNT(*) AS total FROM students WHERE school_id = ?";

    const teachersQuery = role === "super_admin"
      ? "SELECT COUNT(*) AS total FROM users WHERE LOWER(COALESCE(role, '')) = 'teacher'"
      : "SELECT COUNT(*) AS total FROM users WHERE school_id = ? AND LOWER(COALESCE(role, '')) = 'teacher'";

    const classesQuery = role === "super_admin"
      ? "SELECT COUNT(*) AS total FROM classes"
      : "SELECT COUNT(*) AS total FROM classes WHERE school_id = ?";

    const studentsArgs = role === "super_admin" ? [] : [schoolId];
    const teachersArgs = role === "super_admin" ? [] : [schoolId];
    const classesArgs = role === "super_admin" ? [] : [schoolId];

    const studentsTotal = await safeCount(studentsQuery, studentsArgs);
    const teachersTotal = await safeCount(teachersQuery, teachersArgs);
    const classesTotal = await safeCount(classesQuery, classesArgs);

    res.json({
      students: studentsTotal,
      teachers: teachersTotal,
      classes: classesTotal
    });

  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
