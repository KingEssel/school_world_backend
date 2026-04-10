const db = require("../config/db");

exports.markAttendance = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { staff_id, attendance_date, status } = req.body;

    if (!staff_id || !attendance_date || !status) {
      return res.status(400).json({ message: "staff_id, attendance_date and status are required" });
    }

    const [result] = await db.query(
      `INSERT INTO staff_attendance
       (school_id, staff_id, attendance_date, status)
       VALUES (?, ?, ?, ?)`,
      [schoolId, staff_id, attendance_date, status]
    );

    const [rows] = await db.query(
      "SELECT * FROM staff_attendance WHERE id = ? LIMIT 1",
      [result.insertId]
    );

    return res.status(201).json(rows[0] || { id: result.insertId });
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Staff attendance table is not migrated yet" });
    }
    return res.status(500).json({ message: err.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT *
       FROM staff_attendance
       WHERE school_id = ?
       ORDER BY id DESC`,
      [req.schoolId]
    );
    return res.json(rows);
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    return res.status(500).json({ message: err.message });
  }
};
