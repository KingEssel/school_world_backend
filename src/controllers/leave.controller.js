const { ensureModelsOr503 } = require("../utils/getModels");
const { badRequest, notFound, serverError } = require("../utils/http");

exports.createType = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { name, paid, max_days_per_year } = req.body || {};
    if (!name) return badRequest(res, "name is required");

    const row = await db.LeaveType.create({
      school_id: schoolId,
      name,
      paid: paid ?? true,
      max_days_per_year: max_days_per_year ?? null
    });

    return res.status(201).json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listTypes = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const rows = await db.LeaveType.findAll({
      where: { school_id: req.schoolId },
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.request = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { staff_id, leave_type_id, start_date, end_date, reason } = req.body || {};

    if (!staff_id || !leave_type_id || !start_date || !end_date) {
      return badRequest(res, "staff_id, leave_type_id, start_date, end_date are required");
    }

    const staff = await db.Staff.findOne({ where: { id: staff_id, school_id: schoolId } });
    if (!staff) return notFound(res, "Staff not found in this school");

    const type = await db.LeaveType.findOne({ where: { id: leave_type_id, school_id: schoolId } });
    if (!type) return notFound(res, "Leave type not found in this school");

    const row = await db.StaffLeaveRequest.create({
      school_id: schoolId,
      staff_id,
      leave_type_id,
      start_date,
      end_date,
      total_days: null,
      reason: reason || null,
      status: "pending",
      requested_at: new Date()
    });

    return res.status(201).json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listRequests = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const rows = await db.StaffLeaveRequest.findAll({
      where: { school_id: req.schoolId },
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.review = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const id = Number(req.params.id);
    const { status, review_note } = req.body || {};

    if (!["approved", "rejected", "cancelled"].includes(status)) {
      return badRequest(res, "status must be one of: approved, rejected, cancelled");
    }

    const row = await db.StaffLeaveRequest.findOne({ where: { id, school_id: schoolId } });
    if (!row) return notFound(res, "Leave request not found");

    await row.update({
      status,
      reviewed_by: req.user?.id || null,
      reviewed_at: new Date(),
      review_note: review_note || null
    });

    return res.json(row);
  } catch (err) {
    return serverError(res, err);
  }
};
