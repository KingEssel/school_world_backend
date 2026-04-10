const db = require("../config/db");

/**
 * Helper: get active academic year id for this tenant (school)
 */
async function getActiveAcademicYearId(schoolId) {
  const [rows] = await db.query(
    `SELECT id
       FROM academic_years
      WHERE school_id = ?
        AND is_active = 1
      ORDER BY id DESC
      LIMIT 1`,
    [schoolId]
  );
  return rows[0]?.id || null;
}

/**
 * Helper: safe JSON parse (frontend will send objects; mysql2 will stringify)
 */
function normalizeJson(payload) {
  if (payload === undefined) return undefined;
  if (payload === null) return null;
  if (typeof payload === "object") return payload;
  try {
    return JSON.parse(payload);
  } catch {
    return payload;
  }
}

/**
 * OPTIONAL Auto-calc stats from existing tables (adjust table/field names if needed)
 * Assumptions (edit to match your DB):
 * - students table has: school_id, status ('active'), gender ('male'/'female')
 * - staff table has: school_id, type ('teaching'/'non_teaching') OR role
 */
async function computeAutoStats(schoolId) {
  // Students (edit if your gender values differ)
  const [[s]] = await db.query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN LOWER(gender) = 'male' THEN 1 ELSE 0 END) AS male,
       SUM(CASE WHEN LOWER(gender) = 'female' THEN 1 ELSE 0 END) AS female
     FROM students
     WHERE school_id = ?
       AND status = 'active'`,
    [schoolId]
  );

  // Staff (edit table/columns to match your Staff module)
  let staff = { total: 0, teaching: 0, nonTeaching: 0 };
  try {
    const [[t]] = await db.query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN LOWER(staff_type) = 'teaching' THEN 1 ELSE 0 END) AS teaching,
         SUM(CASE WHEN LOWER(staff_type) = 'non_teaching' THEN 1 ELSE 0 END) AS nonTeaching
       FROM staff
       WHERE school_id = ?
         AND status = 'active'`,
      [schoolId]
    );
    staff = {
      total: Number(t?.total || 0),
      teaching: Number(t?.teaching || 0),
      nonTeaching: Number(t?.nonTeaching || 0)
    };
  } catch (_e) {
    // If your staff table name differs, keep staff stats as zero and update later
    staff = { total: 0, teaching: 0, nonTeaching: 0 };
  }

  return {
    total_students: Number(s?.total || 0),
    male_students: Number(s?.male || 0),
    female_students: Number(s?.female || 0),
    total_staff: staff.total,
    total_teaching_staff: staff.teaching,
    total_non_teaching_staff: staff.nonTeaching
  };
}

/**
 * GET /api/census/current
 * Returns the census draft for active academic year (creates one if none exists)
 */
exports.getCurrent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    if (!schoolId) return res.status(400).json({ message: "school_id missing (tenant)" });

    const academicYearId = await getActiveAcademicYearId(schoolId);
    if (!academicYearId) {
      return res.status(400).json({ message: "No active academic year for this school" });
    }

    const [rows] = await db.query(
      `SELECT *
         FROM annual_school_census
        WHERE school_id = ?
          AND academic_year_id = ?
        LIMIT 1`,
      [schoolId, academicYearId]
    );

    if (rows.length) return res.json(rows[0]);

    // Create initial draft with auto stats
    const stats = await computeAutoStats(schoolId);

    const userId = req.user?.id || null;

    const [ins] = await db.query(
      `INSERT INTO annual_school_census
       (school_id, academic_year_id, status,
        total_students, male_students, female_students,
        total_staff, total_teaching_staff, total_non_teaching_staff,
        school_profile, student_statistics, staff_statistics,
        infrastructure, facilities, special_programs, financial_data,
        created_by, updated_by)
       VALUES (?, ?, 'draft',
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?)`,
      [
        schoolId,
        academicYearId,
        stats.total_students,
        stats.male_students,
        stats.female_students,
        stats.total_staff,
        stats.total_teaching_staff,
        stats.total_non_teaching_staff,
        JSON.stringify({}),
        JSON.stringify({}),
        JSON.stringify({}),
        JSON.stringify({}),
        JSON.stringify({}),
        JSON.stringify([]),
        JSON.stringify({}),
        userId,
        userId
      ]
    );

    const [created] = await db.query(
      `SELECT *
         FROM annual_school_census
        WHERE id = ?
        LIMIT 1`,
      [ins.insertId]
    );

    return res.json(created[0]);
  } catch (err) {
    console.error("census.getCurrent error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * PUT /api/census/current
 * Updates draft census sections (blocked if submitted)
 * Body can include any of:
 * school_profile, student_statistics, staff_statistics, infrastructure, facilities, special_programs, financial_data
 */
exports.updateCurrent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    if (!schoolId) return res.status(400).json({ message: "school_id missing (tenant)" });

    const academicYearId = await getActiveAcademicYearId(schoolId);
    if (!academicYearId) {
      return res.status(400).json({ message: "No active academic year for this school" });
    }

    const [rows] = await db.query(
      `SELECT id, status
         FROM annual_school_census
        WHERE school_id = ?
          AND academic_year_id = ?
        LIMIT 1`,
      [schoolId, academicYearId]
    );
    if (!rows.length) return res.status(404).json({ message: "Census draft not found" });
    if (rows[0].status === "submitted") {
      return res.status(409).json({ message: "Census already submitted and locked" });
    }

    const payload = {
      school_profile: normalizeJson(req.body.school_profile),
      student_statistics: normalizeJson(req.body.student_statistics),
      staff_statistics: normalizeJson(req.body.staff_statistics),
      infrastructure: normalizeJson(req.body.infrastructure),
      facilities: normalizeJson(req.body.facilities),
      special_programs: normalizeJson(req.body.special_programs),
      financial_data: normalizeJson(req.body.financial_data)
    };

    // Recompute snapshot stats (optional but recommended)
    const stats = await computeAutoStats(schoolId);

    const userId = req.user?.id || null;

    await db.query(
      `UPDATE annual_school_census
          SET school_profile = COALESCE(?, school_profile),
              student_statistics = COALESCE(?, student_statistics),
              staff_statistics = COALESCE(?, staff_statistics),
              infrastructure = COALESCE(?, infrastructure),
              facilities = COALESCE(?, facilities),
              special_programs = COALESCE(?, special_programs),
              financial_data = COALESCE(?, financial_data),

              total_students = ?,
              male_students = ?,
              female_students = ?,
              total_staff = ?,
              total_teaching_staff = ?,
              total_non_teaching_staff = ?,

              updated_by = ?
        WHERE id = ?
          AND school_id = ?
          AND academic_year_id = ?`,
      [
        payload.school_profile !== undefined ? JSON.stringify(payload.school_profile) : null,
        payload.student_statistics !== undefined ? JSON.stringify(payload.student_statistics) : null,
        payload.staff_statistics !== undefined ? JSON.stringify(payload.staff_statistics) : null,
        payload.infrastructure !== undefined ? JSON.stringify(payload.infrastructure) : null,
        payload.facilities !== undefined ? JSON.stringify(payload.facilities) : null,
        payload.special_programs !== undefined ? JSON.stringify(payload.special_programs) : null,
        payload.financial_data !== undefined ? JSON.stringify(payload.financial_data) : null,

        stats.total_students,
        stats.male_students,
        stats.female_students,
        stats.total_staff,
        stats.total_teaching_staff,
        stats.total_non_teaching_staff,

        userId,
        rows[0].id,
        schoolId,
        academicYearId
      ]
    );

    const [updated] = await db.query(
      `SELECT *
         FROM annual_school_census
        WHERE id = ?
        LIMIT 1`,
      [rows[0].id]
    );

    return res.json(updated[0]);
  } catch (err) {
    console.error("census.updateCurrent error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * POST /api/census/current/submit
 * Locks the census for the active academic year
 */
exports.submitCurrent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    if (!schoolId) return res.status(400).json({ message: "school_id missing (tenant)" });

    const academicYearId = await getActiveAcademicYearId(schoolId);
    if (!academicYearId) {
      return res.status(400).json({ message: "No active academic year for this school" });
    }

    const [rows] = await db.query(
      `SELECT id, status
         FROM annual_school_census
        WHERE school_id = ?
          AND academic_year_id = ?
        LIMIT 1`,
      [schoolId, academicYearId]
    );
    if (!rows.length) return res.status(404).json({ message: "Census draft not found" });
    if (rows[0].status === "submitted") return res.json({ message: "Already submitted" });

    await db.query(
      `UPDATE annual_school_census
          SET status = 'submitted',
              submitted_at = NOW()
        WHERE id = ?
          AND school_id = ?
          AND academic_year_id = ?
          AND status = 'draft'`,
      [rows[0].id, schoolId, academicYearId]
    );

    const [updated] = await db.query(
      `SELECT *
         FROM annual_school_census
        WHERE id = ?
        LIMIT 1`,
      [rows[0].id]
    );

    return res.json(updated[0]);
  } catch (err) {
    console.error("census.submitCurrent error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
