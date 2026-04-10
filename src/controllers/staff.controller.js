const { ensureModelsOr503 } = require("../utils/getModels");
const { badRequest, notFound, serverError } = require("../utils/http");

function pickNullable(v) {
  return (v === undefined || v === null || String(v).trim() === "") ? null : v;
}

exports.create = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;

    const {
      staff_code,
      staff_type,
      first_name,
      middle_name,
      surname,
      gender,
      date_of_birth,
      phone_primary,
      phone_secondary,
      email,
      address,
      ghana_card_no,
      ssnit_no,
      emergency_contact_name,
      emergency_contact_phone,
      emergency_contact_relation,
      profile_photo_url,
      user_id
    } = req.body || {};

    if (!staff_code || !first_name || !surname) {
      return badRequest(res, "staff_code, first_name, surname are required");
    }

    if (user_id) {
      const user = await db.User.findOne({ where: { id: user_id, school_id: schoolId } });
      if (!user) return badRequest(res, "Invalid user_id for this school");
    }

    const created = await db.Staff.create({
      school_id: schoolId,
      user_id: pickNullable(user_id),
      staff_code,
      staff_type: staff_type || "teaching",
      first_name,
      middle_name: pickNullable(middle_name),
      surname,
      gender: pickNullable(gender),
      date_of_birth: pickNullable(date_of_birth),
      phone_primary: pickNullable(phone_primary),
      phone_secondary: pickNullable(phone_secondary),
      email: pickNullable(email),
      address: pickNullable(address),
      ghana_card_no: pickNullable(ghana_card_no),
      ssnit_no: pickNullable(ssnit_no),
      emergency_contact_name: pickNullable(emergency_contact_name),
      emergency_contact_phone: pickNullable(emergency_contact_phone),
      emergency_contact_relation: pickNullable(emergency_contact_relation),
      profile_photo_url: pickNullable(profile_photo_url),
      status: "active"
    });

    return res.status(201).json(created);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.list = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;

    const rows = await db.Staff.findAll({
      where: { school_id: schoolId },
      order: [["id", "DESC"]]
    });

    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.getOne = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const id = Number(req.params.id);

    const row = await db.Staff.findOne({ where: { id, school_id: schoolId } });
    if (!row) return notFound(res, "Staff not found");

    return res.json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.update = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const id = Number(req.params.id);

    const existing = await db.Staff.findOne({ where: { id, school_id: schoolId } });
    if (!existing) return notFound(res, "Staff not found");

    if (req.body && "school_id" in req.body) delete req.body.school_id;

    if (req.body && "middle_name" in req.body) {
      req.body.middle_name = pickNullable(req.body.middle_name);
    }

    if (req.body && "user_id" in req.body && req.body.user_id) {
      const user = await db.User.findOne({ where: { id: req.body.user_id, school_id: schoolId } });
      if (!user) return badRequest(res, "Invalid user_id for this school");
    }

    await existing.update(req.body || {});
    return res.json(existing);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.remove = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const id = Number(req.params.id);

    const existing = await db.Staff.findOne({ where: { id, school_id: schoolId } });
    if (!existing) return notFound(res, "Staff not found");

    await existing.destroy();
    return res.json({ message: "Deleted" });
  } catch (err) {
    return serverError(res, err);
  }
};
