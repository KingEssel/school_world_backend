const express = require("express");
const router = express.Router();
const db = require("../config/db");

const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");

router.get("/plans", requireAuth, resolveTenant, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, price, billing_cycle, features_json FROM plans WHERE status='active' ORDER BY price ASC"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /billing/plans error:", err);
    res.status(500).json({ message: "Failed to fetch plans" });
  }
});

router.get("/subscription", requireAuth, resolveTenant, async (req, res) => {
  try {
    const schoolId = req.schoolId;

    const [subRows] = await db.query(
      `SELECT sub.*, p.name AS plan_name, p.price, p.billing_cycle, p.features_json
       FROM subscriptions sub
       JOIN plans p ON p.id = sub.plan_id
       WHERE sub.school_id = ?
       ORDER BY sub.id DESC
       LIMIT 1`,
      [schoolId]
    );

    res.json(subRows[0] || null);
  } catch (err) {
    console.error("GET /billing/subscription error:", err);
    res.status(500).json({ message: "Failed to fetch subscription" });
  }
});

router.post("/subscribe", requireAuth, resolveTenant, async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { plan_id } = req.body;

    if (!plan_id) {
      return res.status(400).json({ message: "plan_id required" });
    }

    const [planRows] = await db.query(
      "SELECT id, price FROM plans WHERE id=? AND status='active' LIMIT 1",
      [plan_id]
    );

    const plan = planRows[0];
    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    await db.query(
      `UPDATE subscriptions
       SET status='canceled', end_date=CURDATE()
       WHERE school_id=? AND status IN ('trial','active','past_due')`,
      [schoolId]
    );

    const status = Number(plan.price) > 0 ? "past_due" : "active";

    const [result] = await db.query(
      `INSERT INTO subscriptions
       (school_id, plan_id, status, start_date)
       VALUES (?, ?, ?, CURDATE())`,
      [schoolId, plan_id, status]
    );

    if (Number(plan.price) > 0) {
      await db.query(
        `INSERT INTO invoices
         (school_id, subscription_id, amount, status, due_date)
         VALUES (?, ?, ?, 'unpaid', DATE_ADD(CURDATE(), INTERVAL 3 DAY))`,
        [schoolId, result.insertId, plan.price]
      );
    }

    res.json({ message: "Subscription updated" });
  } catch (err) {
    console.error("POST /billing/subscribe error:", err);
    res.status(500).json({ message: "Failed to update subscription" });
  }
});

router.post("/cancel", requireAuth, resolveTenant, async (req, res) => {
  try {
    const schoolId = req.schoolId;

    await db.query(
      `UPDATE subscriptions
       SET status='canceled', end_date=CURDATE()
       WHERE school_id=? AND status IN ('trial','active','past_due')`,
      [schoolId]
    );

    res.json({ message: "Subscription canceled" });
  } catch (err) {
    console.error("POST /billing/cancel error:", err);
    res.status(500).json({ message: "Failed to cancel subscription" });
  }
});

module.exports = router;
