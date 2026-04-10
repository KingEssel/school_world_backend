const db = require("../config/db");

function isValidDate(value) {
  return !Number.isNaN(Date.parse(value));
}

function pickFirst(...values) {
  for (const v of values) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return null;
}

async function resolveAcademicYearId({ schoolId, academicYearId }) {
  if (academicYearId) {
    // Accept common client payload shapes (id/value/object), then validate in DB.
    const rawAcademicYearId =
      typeof academicYearId === "object" && academicYearId !== null
        ? (academicYearId.id ?? academicYearId.value ?? academicYearId.academic_year_id)
        : academicYearId;

    const normalizedAcademicYearId =
      typeof rawAcademicYearId === "string" ? rawAcademicYearId.trim() : rawAcademicYearId;

    if (!normalizedAcademicYearId) {
      return { error: "Academic year ID is invalid" };
    }

    const [yearRows] = await db.query(
      `SELECT id
       FROM academic_years
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [normalizedAcademicYearId, schoolId]
    );

    if (!yearRows.length) {
      return { error: "Academic year not found for this school" };
    }

    // Return canonical DB value (no Number casting; supports UUID/string IDs).
    return { academicYearId: yearRows[0].id };
  }

  const [activeRows] = await db.query(
    `SELECT id
     FROM academic_years
     WHERE school_id = ?
       AND is_active = 1
     LIMIT 1`,
    [schoolId]
  );

  if (!activeRows.length) {
    return { error: "No active academic year found for this school" };
  }

  return { academicYearId: activeRows[0].id };
}

exports.assignStudent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const body = req.body || {};
    const studentId = pickFirst(body.student_id, body.studentId, body.id, body.student?.id);
    const classId = pickFirst(body.class_id, body.classId, body.class?.id);
    const academicYearId = pickFirst(body.academic_year_id, body.academicYearId);
    const assignedAt = pickFirst(body.assigned_at, body.assignedAt) || new Date().toISOString().slice(0, 19).replace("T", " ");
    const streamId = pickFirst(body.stream_id, body.streamId) || null;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!studentId || !classId) {
      return res.status(400).json({
        message: "student_id and class_id are required"
      });
    }

    if (!isValidDate(assignedAt)) {
      return res.status(400).json({ message: "assigned_at must be a valid date" });
    }

    const academicYearResolution = await resolveAcademicYearId({
      schoolId,
      academicYearId
    });
    if (academicYearResolution.error) {
      return res.status(400).json({ message: academicYearResolution.error });
    }
    const resolvedAcademicYearId = academicYearResolution.academicYearId;

    const [studentRows] = await db.query(
      `SELECT id
       FROM students
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [studentId, schoolId]
    );
    if (!studentRows.length) {
      return res.status(404).json({ message: "Student not found for this school" });
    }

    const [classRows] = await db.query(
      `SELECT id
       FROM classes
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [classId, schoolId]
    );
    if (!classRows.length) {
      return res.status(404).json({ message: "Class not found for this school" });
    }

    const [existingRows] = await db.query(
      `SELECT id
       FROM student_class_assignments
       WHERE school_id = ?
         AND student_id = ?
         AND academic_year_id = ?
         AND status = 'active'
       LIMIT 1`,
      [schoolId, studentId, resolvedAcademicYearId]
    );

    if (existingRows.length) {
      return res.status(400).json({
        message: "Student already has an active assignment for this academic year"
      });
    }

    await db.query(
      `INSERT INTO student_class_assignments
       (school_id, student_id, class_id, stream_id, academic_year_id, status, assigned_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?)`,
      [schoolId, studentId, classId, streamId, resolvedAcademicYearId, assignedAt]
    );

    return res.status(201).json({ message: "Student assigned successfully" });
  } catch (error) {
    console.error("Assign student error:", error);
    return res.status(500).json({ message: "Failed to assign student" });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { academic_year_id } = req.query;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const academicYearResolution = await resolveAcademicYearId({
      schoolId,
      academicYearId: academic_year_id
    });
    if (academicYearResolution.error) {
      return res.status(400).json({ message: academicYearResolution.error });
    }
    const resolvedAcademicYearId = academicYearResolution.academicYearId;

    const [rows] = await db.query(
      `SELECT
          sca.id,
          sca.student_id,
          s.full_name AS student_name,
          sca.class_id,
          c.name AS class_name,
          sca.stream_id,
          sca.academic_year_id,
          sca.status,
          sca.assigned_at,
          sca.created_at
       FROM student_class_assignments sca
       JOIN students s
         ON s.id = sca.student_id
        AND s.school_id = sca.school_id
       JOIN classes c
         ON c.id = sca.class_id
        AND c.school_id = sca.school_id
       WHERE sca.school_id = ?
         AND sca.academic_year_id = ?
       ORDER BY sca.assigned_at DESC, sca.id DESC`,
      [schoolId, resolvedAcademicYearId]
    );

    return res.json({
      academic_year_id: resolvedAcademicYearId,
      count: rows.length,
      assignments: rows
    });
  } catch (error) {
    console.error("Get assignments error:", error);
    return res.status(500).json({ message: "Failed to fetch assignments" });
  }
};

exports.promoteStudent = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const body = req.body || {};
    const assignmentId = pickFirst(body.assignment_id, body.assignmentId, body.id);
    const newClassId = pickFirst(body.new_class_id, body.newClassId, body.class_id, body.classId);
    const newAcademicYearId = pickFirst(body.new_academic_year_id, body.newAcademicYearId, body.academic_year_id, body.academicYearId);
    const assignedAt = pickFirst(body.assigned_at, body.assignedAt) || new Date().toISOString().slice(0, 19).replace("T", " ");
    const streamId = pickFirst(body.stream_id, body.streamId) || null;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!assignmentId || !newClassId) {
      return res.status(400).json({
        message: "assignment_id and new_class_id are required"
      });
    }

    if (!isValidDate(assignedAt)) {
      return res.status(400).json({ message: "assigned_at must be a valid date" });
    }

    const academicYearResolution = await resolveAcademicYearId({
      schoolId,
      academicYearId: newAcademicYearId
    });
    if (academicYearResolution.error) {
      return res.status(400).json({ message: academicYearResolution.error });
    }
    const resolvedAcademicYearId = academicYearResolution.academicYearId;

    const [oldRows] = await db.query(
      `SELECT id, student_id, status
       FROM student_class_assignments
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [assignmentId, schoolId]
    );

    if (!oldRows.length) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const oldAssignment = oldRows[0];
    if (oldAssignment.status !== "active") {
      return res.status(400).json({ message: "Only active assignments can be promoted" });
    }

    const [classRows] = await db.query(
      `SELECT id
       FROM classes
       WHERE id = ?
         AND school_id = ?
       LIMIT 1`,
      [newClassId, schoolId]
    );
    if (!classRows.length) {
      return res.status(404).json({ message: "Target class not found for this school" });
    }

    const [duplicateRows] = await db.query(
      `SELECT id
       FROM student_class_assignments
       WHERE school_id = ?
         AND student_id = ?
         AND academic_year_id = ?
         AND status = 'active'
       LIMIT 1`,
      [schoolId, oldAssignment.student_id, resolvedAcademicYearId]
    );

    if (duplicateRows.length) {
      return res.status(400).json({
        message: "Student already has an active assignment for the target academic year"
      });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `UPDATE student_class_assignments
         SET status = 'promoted'
         WHERE id = ?
           AND school_id = ?`,
        [assignmentId, schoolId]
      );

      await conn.query(
        `INSERT INTO student_class_assignments
         (school_id, student_id, class_id, stream_id, academic_year_id, status, assigned_at)
         VALUES (?, ?, ?, ?, ?, 'active', ?)`,
        [
          schoolId,
          oldAssignment.student_id,
          newClassId,
          streamId,
          resolvedAcademicYearId,
          assignedAt
        ]
      );

      await conn.commit();
    } catch (txError) {
      await conn.rollback();
      throw txError;
    } finally {
      conn.release();
    }

    return res.json({ message: "Student promoted successfully" });
  } catch (error) {
    console.error("Promote student error:", error);
    return res.status(500).json({ message: "Failed to promote student" });
  }
};
