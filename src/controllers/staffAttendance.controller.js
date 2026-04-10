const { ensureModelsOr503 } = require("../utils/getModels");
const { badRequest, notFound, serverError } = require("../utils/http");

exports.mark = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { staff_id, attendance_date, status, check_in_time, check_out_time, notes } = req.body || {};

    if (!staff_id || !attendance_date) return badRequest(res, "staff_id and attendance_date are required");

    const staff = await db.Staff.findOne({ where: { id: staff_id, school_id: schoolId } });
    if (!staff) return notFound(res, "Staff not found in this school");

    const existing = await db.StaffAttendance.findOne({
      where: { school_id: schoolId, staff_id, attendance_date }
    });

    const payload = {
      school_id: schoolId,
      staff_id,
      attendance_date,
      status: status || "present",
      check_in_time: check_in_time || null,
      check_out_time: check_out_time || null,
      notes: notes || null,
      recorded_by: req.user?.id || null
    };

    const row = existing ? await existing.update(payload) : await db.StaffAttendance.create(payload);
    return res.status(existing ? 200 : 201).json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.list = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { date } = req.query || {};

    const where = { school_id: schoolId };
    if (date) where.attendance_date = date;

    const rows = await db.StaffAttendance.findAll({
      where,
      order: [["attendance_date", "DESC"], ["id", "DESC"]]
    });

    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};
