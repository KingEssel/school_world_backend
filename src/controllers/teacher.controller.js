const { ensureModelsOr503 } = require("../utils/getModels");
const { getActiveAcademicYearOr400 } = require("../utils/academics");
const { badRequest, notFound, serverError } = require("../utils/http");

exports.assignClass = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { staff_id, class_id, role, start_date, end_date } = req.body || {};

    if (!staff_id || !class_id) return badRequest(res, "staff_id and class_id are required");

    const year = await getActiveAcademicYearOr400(req, res);
    if (!year) return;

    const staff = await db.Staff.findOne({ where: { id: staff_id, school_id: schoolId } });
    if (!staff) return notFound(res, "Staff not found in this school");

    const cls = await db.Class.findOne({ where: { id: class_id, school_id: schoolId } });
    if (!cls) return notFound(res, "Class not found in this school");

    const created = await db.TeacherClassAssignment.create({
      school_id: schoolId,
      academic_year_id: year.id,
      staff_id,
      class_id,
      role: role || "class_teacher",
      start_date: start_date || null,
      end_date: end_date || null,
      is_active: true
    });

    return res.status(201).json(created);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.assignSubject = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { staff_id, class_id, subject_id, periods_per_week } = req.body || {};

    if (!staff_id || !class_id || !subject_id) {
      return badRequest(res, "staff_id, class_id, subject_id are required");
    }

    const year = await getActiveAcademicYearOr400(req, res);
    if (!year) return;

    const staff = await db.Staff.findOne({ where: { id: staff_id, school_id: schoolId } });
    if (!staff) return notFound(res, "Staff not found in this school");

    const cls = await db.Class.findOne({ where: { id: class_id, school_id: schoolId } });
    if (!cls) return notFound(res, "Class not found in this school");

    const subject = await db.Subject.findOne({ where: { id: subject_id } });
    if (!subject) return notFound(res, "Subject not found");

    if (subject.school_id !== undefined && subject.school_id !== null && subject.school_id !== schoolId) {
      return badRequest(res, "Subject does not belong to this school");
    }

    const created = await db.TeacherSubjectAssignment.create({
      school_id: schoolId,
      academic_year_id: year.id,
      staff_id,
      class_id,
      subject_id,
      periods_per_week: periods_per_week ?? null,
      is_active: true
    });

    return res.status(201).json(created);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listClassAssignments = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const rows = await db.TeacherClassAssignment.findAll({
      where: { school_id: req.schoolId },
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listSubjectAssignments = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const rows = await db.TeacherSubjectAssignment.findAll({
      where: { school_id: req.schoolId },
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};
