const db = require("../config/db");
let statusMetaCache = null;

async function getStudentStatusMeta() {
  if (statusMetaCache) return statusMetaCache;

  const [rows] = await db.query(
    `SELECT COLUMN_TYPE
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'students'
       AND COLUMN_NAME = 'status'
     LIMIT 1`
  );

  const columnType = rows[0]?.COLUMN_TYPE || "";
  const enumValues = [];
  const re = /'([^']+)'/g;
  let m;
  while ((m = re.exec(columnType)) !== null) {
    enumValues.push(m[1]);
  }

  const withdrawValue =
    (enumValues.includes("inactive") && "inactive") ||
    (enumValues.includes("withdrawn") && "withdrawn") ||
    (enumValues.includes("left") && "left") ||
    (enumValues.includes("deleted") && "deleted") ||
    null;

  statusMetaCache = { enumValues, withdrawValue };
  return statusMetaCache;
}

/* =========================
   CREATE STUDENT
========================= */
exports.createStudent = async (req, res) => {
  try {
    const schoolId = req.schoolId;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const {
      first_name,
      middle_name,
      surname,
      gender,
      admission_number,
      date_of_birth,
      parent_name,
      parent_phone,
      parent_email,
      address
    } = req.body;

    if (!first_name || !surname || !gender || !admission_number) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    const [years] = await db.query(
      `SELECT id
       FROM academic_years
       WHERE school_id = ?
       AND is_active = 1
       LIMIT 1`,
      [schoolId]
    );

    if (!years.length) {
      return res.status(400).json({
        message: "No active academic year found. Please create or activate one."
      });
    }

    const activeAcademicYearId = years[0].id;

    const [result] = await db.query(
      `INSERT INTO students (
        school_id,
        academic_year_id,
        first_name,
        middle_name,
        surname,
        gender,
        admission_number,
        date_of_birth,
        parent_name,
        parent_phone,
        parent_email,
        address,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        schoolId,
        activeAcademicYearId,
        first_name.trim(),
        middle_name ? middle_name.trim() : null,
        surname.trim(),
        gender,
        admission_number,
        date_of_birth || null,
        parent_name || null,
        parent_phone || null,
        parent_email || null,
        address || null
      ]
    );

    return res.status(201).json({
      message: "Student created successfully",
      studentId: result.insertId
    });

  } catch (error) {
    console.error("Create student error:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

/* =========================
   GET STUDENTS
========================= */
exports.getStudents = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const includeInactive = String(req.query.include_inactive || "").toLowerCase() === "true";

    const sql = includeInactive
      ? "SELECT * FROM students WHERE school_id = ? ORDER BY id DESC"
      : `SELECT * FROM students
         WHERE school_id = ?
           AND (status = 'active' OR status IS NULL)
         ORDER BY id DESC`;

    const [rows] = await db.query(sql, [schoolId]);

    res.json(rows);

  } catch (err) {
    console.error("GET STUDENTS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ========================================
// GET GUARDIANS (Multi-tenant safe)
// ========================================
exports.getGuardians = async (req, res) => {
  try {
    const schoolId = req.schoolId;

    if (!schoolId) {
      return res.status(400).json({ message: "School context missing" });
    }

    const [rows] = await db.query(
      `SELECT
          MIN(id) AS id,
          parent_name AS guardian_name,
          parent_phone AS guardian_phone,
          parent_email AS guardian_email,
          COUNT(*) AS students_count
       FROM students
       WHERE school_id = ?
         AND (
           (parent_name IS NOT NULL AND TRIM(parent_name) <> '')
           OR (parent_phone IS NOT NULL AND TRIM(parent_phone) <> '')
           OR (parent_email IS NOT NULL AND TRIM(parent_email) <> '')
         )
       GROUP BY parent_name, parent_phone, parent_email
       ORDER BY guardian_name ASC, id DESC`,
      [schoolId]
    );

    return res.json(rows);
  } catch (error) {
    console.error("GET GUARDIANS ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ========================================
// GET STUDENTS BY CLASS (Multi-tenant safe)
// ========================================
exports.getStudentsByClass = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { class_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "School context missing" });
    }

    if (!class_id) {
      return res.status(400).json({ message: "class_id required" });
    }

    const [rows] = await db.query(
      `SELECT id, first_name, middle_name, surname
       FROM students
       WHERE school_id = ?
       AND class_id = ?
       AND status = 'active'
       ORDER BY first_name ASC`,
      [schoolId, class_id]
    );

    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   UPDATE/WITHDRAW STUDENT
========================= */
exports.updateStudent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const studentId = Number(req.params.id);
    const payload = req.body || {};

    if (!schoolId) {
      return res.status(400).json({ message: "School context missing" });
    }

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const [existing] = await db.query(
      `SELECT id
       FROM students
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [studentId, schoolId]
    );

    if (!existing.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    const setClauses = [];
    const values = [];
    const nullableFields = new Set([
      "middle_name",
      "date_of_birth",
      "parent_name",
      "parent_phone",
      "parent_email",
      "address",
      "class_id"
    ]);

    const editableFields = [
      "first_name",
      "middle_name",
      "surname",
      "full_name",
      "gender",
      "admission_number",
      "date_of_birth",
      "parent_name",
      "parent_phone",
      "parent_email",
      "address",
      "class_id"
    ];

    for (const field of editableFields) {
      if (!(field in payload)) continue;
      let value = payload[field];

      if (typeof value === "string") {
        value = value.trim();
      }

      if (nullableFields.has(field) && value === "") {
        value = null;
      }

      setClauses.push(`${field} = ?`);
      values.push(value);
    }

    if ("status" in payload) {
      let normalizedStatus = String(payload.status || "").trim().toLowerCase();
      if (!normalizedStatus) {
        return res.status(400).json({ message: "status cannot be empty" });
      }

      const { enumValues, withdrawValue } = await getStudentStatusMeta();

      if (normalizedStatus === "withdrawn" || normalizedStatus === "inactive") {
        if (!withdrawValue) {
          return res.status(400).json({
            message: "This database does not support a withdraw/inactive student status"
          });
        }
        normalizedStatus = withdrawValue;
      }

      if (enumValues.length && !enumValues.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Invalid status. Allowed values: ${enumValues.join(", ")}`
        });
      }

      setClauses.push("status = ?");
      values.push(normalizedStatus);
    }

    if (!setClauses.length) {
      return res.status(400).json({ message: "No updatable fields provided" });
    }

    await db.query(
      `UPDATE students
       SET ${setClauses.join(", ")}
       WHERE id = ?
         AND school_id = ?`,
      [...values, studentId, schoolId]
    );

    return res.json({ message: "Student updated successfully" });
  } catch (error) {
    console.error("UPDATE STUDENT ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   DELETE STUDENT
========================= */
exports.deleteStudent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const studentId = Number(req.params.id);

    if (!schoolId) {
      return res.status(400).json({ message: "School context missing" });
    }

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const [existing] = await db.query(
      `SELECT id
       FROM students
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [studentId, schoolId]
    );

    if (!existing.length) {
      return res.status(404).json({ message: "Student not found" });
    }

    try {
      await db.query(
        `DELETE FROM students
         WHERE id = ?
           AND school_id = ?`,
        [studentId, schoolId]
      );

      return res.json({ message: "Student deleted successfully" });
    } catch (deleteErr) {
      if (deleteErr.code !== "ER_ROW_IS_REFERENCED_2") {
        throw deleteErr;
      }

      const { withdrawValue } = await getStudentStatusMeta();
      if (!withdrawValue) {
        throw deleteErr;
      }

      // Fall back to soft-delete when linked records block physical delete.
      await db.query(
        `UPDATE students
         SET status = ?
         WHERE id = ?
           AND school_id = ?`,
        [withdrawValue, studentId, schoolId]
      );

      return res.json({
        message: "Student archived successfully (linked records prevented permanent deletion)"
      });
    }
  } catch (error) {
    console.error("DELETE STUDENT ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
