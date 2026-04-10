const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.use(requireAuth);
router.use(resolveTenant);

const tableColumnsCache = new Map();

async function getTableColumns(tableName) {
  if (tableColumnsCache.has(tableName)) return tableColumnsCache.get(tableName);

  const [rows] = await db.query(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?`,
    [tableName]
  );

  const set = new Set(rows.map((r) => r.COLUMN_NAME));
  tableColumnsCache.set(tableName, set);
  return set;
}

function computeNumericGrade(midtermScore, endtermScore) {
  const midterm = Number(midtermScore);
  const endterm = Number(endtermScore);
  const total = midterm + endterm;

  let grade;

  if (total >= 80) grade = 1;
  else if (total >= 70) grade = 2;
  else if (total >= 60) grade = 3;
  else if (total >= 50) grade = 4;
  else if (total >= 40) grade = 5;
  else grade = 6;

  return { midterm, endterm, total, grade };
}

router.get("/", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { student_id, class_id, academic_year_id, term, subject_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const columns = await getTableColumns("grades");
    if (!columns.size) return res.json([]);

    const filters = [];
    const params = [];

    if (columns.has("school_id")) {
      filters.push("school_id = ?");
      params.push(schoolId);
    }

    if (student_id && columns.has("student_id")) {
      filters.push("student_id = ?");
      params.push(student_id);
    }
    if (class_id && columns.has("class_id")) {
      filters.push("class_id = ?");
      params.push(class_id);
    }
    if (academic_year_id && columns.has("academic_year_id")) {
      filters.push("academic_year_id = ?");
      params.push(academic_year_id);
    }
    if (term && columns.has("term")) {
      filters.push("term = ?");
      params.push(term);
    }
    if (subject_id && columns.has("subject_id")) {
      filters.push("subject_id = ?");
      params.push(subject_id);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const [rows] = await db.query(
      `SELECT *
       FROM grades
       ${whereClause}
       ORDER BY id DESC`,
      params
    );

    return res.json(rows);
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET /api/grades error:", error);
    return res.status(500).json({ message: "Failed to fetch grades" });
  }
});

router.post("/", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { student_id, class_id, subject_id, academic_year_id, term } = req.body || {};

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!student_id || !class_id || !subject_id) {
      return res.status(400).json({
        message: "student_id, class_id, and subject_id are required"
      });
    }

    const { midterm, endterm, total, grade } = computeNumericGrade(
      req.body?.midterm_score,
      req.body?.endterm_score
    );

    if (!Number.isFinite(midterm) || !Number.isFinite(endterm)) {
      return res.status(400).json({
        message: "midterm_score and endterm_score must be valid numbers"
      });
    }

    const [result] = await db.query(
      `INSERT INTO grades
       (
         school_id,
         student_id,
         class_id,
         subject_id,
         academic_year_id,
         term,
         midterm_score,
         endterm_score,
         total_score,
         grade
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        schoolId,
        student_id,
        class_id,
        subject_id,
        academic_year_id || null,
        term || null,
        midterm,
        endterm,
        total,
        grade
      ]
    );

    const [rows] = await db.query(
      "SELECT * FROM grades WHERE id = ? AND school_id = ? LIMIT 1",
      [result.insertId, schoolId]
    );

    return res.status(201).json(rows[0] || { id: result.insertId });
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Grades table is not migrated yet" });
    }
    console.error("POST /api/grades error:", error);
    return res.status(500).json({ message: "Failed to create grade record" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const id = Number(req.params.id);

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!id) {
      return res.status(400).json({ message: "Valid grade id is required" });
    }

    const { midterm, endterm, total, grade } = computeNumericGrade(
      req.body?.midterm_score,
      req.body?.endterm_score
    );

    if (!Number.isFinite(midterm) || !Number.isFinite(endterm)) {
      return res.status(400).json({
        message: "midterm_score and endterm_score must be valid numbers"
      });
    }

    const [result] = await db.query(
      `UPDATE grades
       SET midterm_score = ?,
           endterm_score = ?,
           total_score = ?,
           grade = ?
       WHERE id = ?
         AND school_id = ?`,
      [midterm, endterm, total, grade, id, schoolId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Grade record not found for this school" });
    }

    const [rows] = await db.query(
      "SELECT * FROM grades WHERE id = ? AND school_id = ? LIMIT 1",
      [id, schoolId]
    );

    return res.json(rows[0] || { id });
  } catch (error) {
    if (error.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Grades table is not migrated yet" });
    }
    console.error("PUT /api/grades/:id error:", error);
    return res.status(500).json({ message: "Failed to update grade record" });
  }
});

module.exports = router;
