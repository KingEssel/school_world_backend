const { ensureModelsOr503 } = require("../utils/getModels");
const { badRequest, notFound, serverError } = require("../utils/http");

exports.createRun = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { period_year, period_month } = req.body || {};

    if (!period_year || !period_month) return badRequest(res, "period_year and period_month are required");

    const row = await db.PayrollRun.create({
      school_id: schoolId,
      period_year,
      period_month,
      run_status: "draft",
      created_by: req.user?.id || null,
      created_at: new Date(),
      finalized_at: null
    });

    return res.status(201).json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listRuns = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const rows = await db.PayrollRun.findAll({
      where: { school_id: req.schoolId },
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.addItem = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { payroll_run_id, staff_id, basic_salary, allowances, deductions, payment_method, payment_reference } = req.body || {};

    if (!payroll_run_id || !staff_id) return badRequest(res, "payroll_run_id and staff_id are required");

    const run = await db.PayrollRun.findOne({ where: { id: payroll_run_id, school_id: schoolId } });
    if (!run) return notFound(res, "Payroll run not found");
    if (run.run_status !== "draft") return badRequest(res, "Payroll run is not draft");

    const staff = await db.Staff.findOne({ where: { id: staff_id, school_id: schoolId } });
    if (!staff) return notFound(res, "Staff not found in this school");

    const b = Number(basic_salary || 0);
    const a = Number(allowances || 0);
    const d = Number(deductions || 0);
    const net = b + a - d;

    const row = await db.PayrollItem.create({
      school_id: schoolId,
      payroll_run_id,
      staff_id,
      basic_salary: b,
      allowances: a,
      deductions: d,
      net_pay: net,
      payment_method: payment_method || null,
      payment_reference: payment_reference || null,
      paid_at: null,
      created_at: new Date()
    });

    return res.status(201).json(row);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.listItems = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { run_id } = req.query || {};
    const where = { school_id: schoolId };
    if (run_id) where.payroll_run_id = run_id;

    const rows = await db.PayrollItem.findAll({
      where,
      order: [["id", "DESC"]]
    });
    return res.json(rows);
  } catch (err) {
    return serverError(res, err);
  }
};

exports.finalizeRun = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const id = Number(req.params.id);

    const run = await db.PayrollRun.findOne({ where: { id, school_id: schoolId } });
    if (!run) return notFound(res, "Payroll run not found");
    if (run.run_status !== "draft") return badRequest(res, "Payroll run is not draft");

    await run.update({ run_status: "finalized", finalized_at: new Date() });
    return res.json(run);
  } catch (err) {
    return serverError(res, err);
  }
};
