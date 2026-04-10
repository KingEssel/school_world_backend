const router = require("express").Router();
const db = require("../config/db");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
let studentStatusMetaCache = null;

function splitFullName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return { first_name: null, middle_name: null, surname: null };
  if (parts.length === 1) return { first_name: parts[0], middle_name: null, surname: null };
  if (parts.length === 2) return { first_name: parts[0], middle_name: null, surname: parts[1] };
  return {
    first_name: parts[0],
    middle_name: parts.slice(1, -1).join(" "),
    surname: parts[parts.length - 1]
  };
}

function pickFirst(...values) {
  for (const v of values) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return null;
}

async function getStudentStatusMeta() {
  if (studentStatusMetaCache) return studentStatusMetaCache;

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

  studentStatusMetaCache = { enumValues };
  return studentStatusMetaCache;
}

async function normalizeStudentStatus(rawStatus) {
  const { enumValues } = await getStudentStatusMeta();
  const requested = String(rawStatus || "").trim().toLowerCase();

  // Default preference for newly admitted/created students.
  const defaultStatus =
    (enumValues.includes("submitted") && "submitted") ||
    (enumValues.includes("pending") && "pending") ||
    (enumValues.includes("applied") && "applied") ||
    (enumValues.includes("active") && "active") ||
    (enumValues.includes("enrolled") && "enrolled") ||
    "active";

  if (!requested) return defaultStatus;
  if (enumValues.length === 0) return requested;
  if (enumValues.includes(requested)) return requested;

  // Common UI value that belongs to applications, not students.
  if (requested === "submitted") return defaultStatus;

  return defaultStatus;
}

async function resolveAcademicYearIdForAdmission(schoolId, requestedAcademicYearId) {
  if (requestedAcademicYearId) return requestedAcademicYearId;

  const [activeRows] = await db.query(
    `SELECT id
     FROM academic_years
     WHERE school_id = ?
       AND is_active = 1
     ORDER BY id DESC
     LIMIT 1`,
    [schoolId]
  );

  if (activeRows.length) return activeRows[0].id;

  // Fallback: use latest academic year if none marked active.
  const [latestRows] = await db.query(
    `SELECT id
     FROM academic_years
     WHERE school_id = ?
     ORDER BY id DESC
     LIMIT 1`,
    [schoolId]
  );

  if (latestRows.length) return latestRows[0].id;
  return null;
}

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.get("/applicants", async (req, res) => {
  try {
    const schoolId = req.schoolId;

    const [rows] = await db.query(
      `SELECT
         id,
         admission_number,
         CONCAT_WS(' ', first_name, middle_name, surname) AS full_name,
         first_name,
         middle_name,
         surname,
         gender,
         date_of_birth,
         address,
         class_id,
         academic_year_id,
         parent_name,
         parent_phone,
         parent_email,
         admission_date,
         CASE
           WHEN admission_number LIKE 'APP-%' THEN 'submitted'
           ELSE status
         END AS status,
         status AS student_status,
         created_at
       FROM students
       WHERE school_id = ?
       ORDER BY id DESC`,
      [schoolId]
    );

    return res.json(rows);
  } catch (error) {
    console.error("GET /api/admissions/applicants error:", error);
    return res.status(500).json({ message: "Failed to fetch applicants" });
  }
});

router.post("/applicants", async (req, res) => {
  try {
    const schoolId = req.schoolId;

    const body = req.body || {};
    const studentPayload = body.student && typeof body.student === "object" ? body.student : {};

    const admissionNumber = pickFirst(body.admission_number, body.admissionNumber, studentPayload.admission_number, studentPayload.admissionNumber);
    const fullNameInput = pickFirst(body.full_name, body.fullName, body.name, studentPayload.full_name, studentPayload.fullName, studentPayload.name);
    const firstNameInput = pickFirst(body.first_name, body.firstName, body.firstname, studentPayload.first_name, studentPayload.firstName, studentPayload.firstname);
    const middleNameInput = pickFirst(body.middle_name, body.middleName, studentPayload.middle_name, studentPayload.middleName);
    const surnameInput = pickFirst(body.surname, body.last_name, body.lastName, body.lastname, studentPayload.surname, studentPayload.last_name, studentPayload.lastName, studentPayload.lastname);
    const gender = pickFirst(body.gender, studentPayload.gender);
    const dateOfBirth = pickFirst(body.date_of_birth, body.dateOfBirth, studentPayload.date_of_birth, studentPayload.dateOfBirth);
    const address = pickFirst(body.address, studentPayload.address);
    const classId = pickFirst(body.class_id, body.classId, studentPayload.class_id, studentPayload.classId);
    const academicYearId = pickFirst(body.academic_year_id, body.academicYearId, studentPayload.academic_year_id, studentPayload.academicYearId);
    const parentName = pickFirst(body.parent_name, body.parentName, studentPayload.parent_name, studentPayload.parentName);
    const parentPhone = pickFirst(body.parent_phone, body.parentPhone, studentPayload.parent_phone, studentPayload.parentPhone, body.phone, body.phone_number, studentPayload.phone, studentPayload.phone_number);
    const parentEmail = pickFirst(body.parent_email, body.parentEmail, studentPayload.parent_email, studentPayload.parentEmail, body.email, studentPayload.email);
    const statusInput = pickFirst(body.status, studentPayload.status);
    const normalizedStatus = await normalizeStudentStatus(statusInput);

    const hasSplitName = Boolean(firstNameInput && surnameInput);
    const hasFullName = Boolean(String(fullNameInput || "").trim());

    if (!hasSplitName && !hasFullName) {
      return res.status(400).json({
        message: "Provide either full_name or first_name and surname"
      });
    }

    const normalizedFromFull = hasFullName ? splitFullName(fullNameInput) : null;
    const finalFirstName = String(firstNameInput || normalizedFromFull?.first_name || "").trim();
    const finalMiddleName = middleNameInput ?? normalizedFromFull?.middle_name ?? null;
    const finalSurname = String(surnameInput || normalizedFromFull?.surname || "").trim();
    const finalFullName = [finalFirstName, finalMiddleName, finalSurname]
      .filter((v) => v !== undefined && v !== null && String(v).trim() !== "")
      .map((v) => String(v).trim())
      .join(" ");

    if (!finalFirstName || !finalSurname) {
      return res.status(400).json({
        message: "Valid student name is required"
      });
    }

    const generatedAdmissionNumber = `APP-${Date.now()}`;
    const finalAdmissionNumber = admissionNumber || generatedAdmissionNumber;

    const resolvedAcademicYearId = await resolveAcademicYearIdForAdmission(
      schoolId,
      academicYearId || null
    );

    if (!resolvedAcademicYearId) {
      return res.status(400).json({
        message: "No academic year found. Please create an academic year first."
      });
    }

    await db.query(
      `INSERT INTO students
       (
         school_id,
         academic_year_id,
         class_id,
         admission_number,
         full_name,
         first_name,
         middle_name,
         surname,
         gender,
         date_of_birth,
         address,
         parent_name,
         parent_phone,
         parent_email,
         status
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        schoolId,
        resolvedAcademicYearId,
        classId || null,
        finalAdmissionNumber,
        finalFullName,
        finalFirstName,
        finalMiddleName ? String(finalMiddleName).trim() : null,
        finalSurname,
        gender || null,
        dateOfBirth || null,
        address || null,
        parentName || null,
        parentPhone || null,
        parentEmail || null,
        normalizedStatus
      ]
    );

    return res.json({ message: "Application submitted successfully" });
  } catch (error) {
    console.error("POST /api/admissions/applicants error:", error);
    return res.status(500).json({ message: "Failed to submit application" });
  }
});

module.exports = router;
