const db = require("../config/db");

exports.getActiveAcademicYear = async (schoolId) => {
  const [rows] = await db.query(
    `SELECT id, school_id, name, is_active
     FROM academic_years
     WHERE school_id = ?
       AND is_active = 1
     LIMIT 1`,
    [schoolId]
  );

  return rows[0] || null;
};
