const db = require("../config/db");

exports.getAcademicYears = async (req, res) => {
  try {
    const schoolId = req.schoolId;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const [rows] = await db.query(
      `SELECT id, name, is_active, created_at
       FROM academic_years
       WHERE school_id = ?
       ORDER BY is_active DESC, id DESC`,
      [schoolId]
    );

    return res.json(rows);
  } catch (error) {
    console.error("getAcademicYears error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.setActiveAcademicYear = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { academic_year_id } = req.body || {};

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!academic_year_id) {
      return res.status(400).json({ message: "academic_year_id is required" });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [targetRows] = await conn.query(
        `SELECT id
         FROM academic_years
         WHERE id = ?
           AND school_id = ?
         LIMIT 1`,
        [academic_year_id, schoolId]
      );

      if (!targetRows.length) {
        await conn.rollback();
        return res.status(404).json({ message: "Academic year not found for this school" });
      }

      await conn.query(
        `UPDATE academic_years
         SET is_active = 0
         WHERE school_id = ?`,
        [schoolId]
      );

      await conn.query(
        `UPDATE academic_years
         SET is_active = 1
         WHERE id = ?
           AND school_id = ?`,
        [academic_year_id, schoolId]
      );

      await conn.commit();
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }

    return res.json({ message: "Active academic year updated successfully" });
  } catch (error) {
    console.error("setActiveAcademicYear error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
