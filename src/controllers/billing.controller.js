const pool = require("../config/db");

function calculateEndDate(interval, startDate = new Date()) {
  const end = new Date(startDate);
  if (interval === "yearly") {
    end.setFullYear(end.getFullYear() + 1);
  } else {
    end.setMonth(end.getMonth() + 1);
  }
  return end;
}

exports.getPlans = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM plans WHERE status = 'active' ORDER BY price_cents ASC"
    );
    return res.json(rows);
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") return res.json([]);
    console.error("GET PLANS ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getSubscription = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, p.code AS plan_code, p.name AS plan_name
       FROM subscriptions s
       LEFT JOIN plans p ON p.id = s.plan_id
       WHERE s.school_id = ?
       ORDER BY s.created_at DESC
       LIMIT 1`,
      [req.schoolId]
    );
    return res.json(rows[0] || null);
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") return res.json(null);
    console.error("GET SUBSCRIPTION ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.subscribe = async (req, res) => {
  try {
    const { plan_id, mark_paid } = req.body;
    if (!plan_id) {
      return res.status(400).json({ message: "plan_id is required" });
    }

    const [planRows] = await pool.query(
      "SELECT * FROM plans WHERE id = ? AND status = 'active' LIMIT 1",
      [plan_id]
    );
    if (!planRows.length) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const plan = planRows[0];

    await pool.query(
      `UPDATE subscriptions
       SET status = 'canceled', canceled_at = NOW(), updated_at = NOW()
       WHERE school_id = ? AND status IN ('trial', 'active', 'past_due')`,
      [req.schoolId]
    );

    const startsAt = new Date();
    const endsAt = calculateEndDate(plan.interval, startsAt);

    await pool.query(
      `INSERT INTO subscriptions
       (id, school_id, plan_id, status, start_date, end_date, created_at, updated_at)
       VALUES (UUID(), ?, ?, ?, ?, ?, NOW(), NOW())`,
      [req.schoolId, plan.id, mark_paid ? "active" : "trial", startsAt, endsAt]
    );

    const [subRows] = await pool.query(
      `SELECT * FROM subscriptions
       WHERE school_id = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.schoolId]
    );

    await pool.query(
      `INSERT INTO invoices
       (id, school_id, subscription_id, amount_cents, currency, status, due_at, paid_at, metadata_json, created_at, updated_at)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        req.schoolId,
        subRows[0].id,
        plan.price_cents,
        plan.currency,
        mark_paid ? "paid" : "issued",
        endsAt,
        mark_paid ? new Date() : null,
        JSON.stringify({ source: "manual", plan_code: plan.code })
      ]
    );

    const [invoiceRows] = await pool.query(
      `SELECT * FROM invoices
       WHERE school_id = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.schoolId]
    );

    let payment = null;
    if (mark_paid) {
      await pool.query(
        `INSERT INTO payments
         (id, school_id, invoice_id, amount_cents, currency, method, status, paid_at, reference, created_at, updated_at)
         VALUES (UUID(), ?, ?, ?, ?, 'manual', 'paid', NOW(), ?, NOW(), NOW())`,
        [
          req.schoolId,
          invoiceRows[0].id,
          invoiceRows[0].amount_cents,
          invoiceRows[0].currency,
          `MANUAL-${Date.now()}`
        ]
      );

      const [payRows] = await pool.query(
        `SELECT * FROM payments
         WHERE school_id = ?
         ORDER BY created_at DESC
         LIMIT 1`,
        [req.schoolId]
      );
      payment = payRows[0] || null;
    }

    return res.status(201).json({
      subscription: subRows[0],
      invoice: invoiceRows[0],
      payment
    });
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Billing tables are not migrated yet" });
    }
    console.error("SUBSCRIBE ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.cancelSubscription = async (req, res) => {
  try {
    const [result] = await pool.query(
      `UPDATE subscriptions
       SET status = 'canceled', canceled_at = NOW(), updated_at = NOW()
       WHERE school_id = ? AND status IN ('trial', 'active', 'past_due')
       ORDER BY created_at DESC
       LIMIT 1`,
      [req.schoolId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "No active subscription found" });
    }

    return res.json({ message: "Subscription canceled" });
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.status(503).json({ message: "Billing tables are not migrated yet" });
    }
    console.error("CANCEL SUBSCRIPTION ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, s.plan_id, p.code AS plan_code, p.name AS plan_name
       FROM invoices i
       LEFT JOIN subscriptions s ON s.id = i.subscription_id
       LEFT JOIN plans p ON p.id = s.plan_id
       WHERE i.school_id = ?
       ORDER BY i.created_at DESC`,
      [req.schoolId]
    );

    return res.json(rows);
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") return res.json([]);
    console.error("GET INVOICES ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
