const db = require("../config/db");

/**
 * Reads current plan limits from plans.features_json
 * and enforces them for the given tenant (school).
 *
 * Usage:
 *   router.post("/students", requireAuth, resolveTenant, requireSubscription, enforceMaxStudents(), handler)
 */
function enforceMaxStudents() {
  return async (req, res, next) => {
    try {
      const schoolId = req.schoolId;
      const sub = req.subscription;

      if (!schoolId || !sub?.plan_id) {
        return res.status(500).json({ message: "Tenant/subscription not loaded" });
      }

      // Load plan features_json
      const [planRows] = await db.query(
        `SELECT id, name, features_json
         FROM plans
         WHERE id = ? AND status='active'
         LIMIT 1`,
        [sub.plan_id]
      );

      const plan = planRows[0];
      if (!plan) {
        return res.status(402).json({ code: "PLAN_NOT_FOUND", message: "Plan not found" });
      }

      // features_json may come back as string or object depending on mysql2 config
      let features = plan.features_json || {};
      if (typeof features === "string") {
        try { features = JSON.parse(features); } catch (e) { features = {}; }
      }

      const maxStudents = Number(features.max_students);

      // If max_students is missing, 0, NaN => treat as unlimited
      if (!maxStudents || Number.isNaN(maxStudents) || maxStudents <= 0) {
        req.plan = plan;
        req.features = features;
        return next();
      }

      // Count ACTIVE students only
      const [countRows] = await db.query(
        `SELECT COUNT(*) AS active_count
         FROM students
         WHERE school_id = ?
           AND (status IS NULL OR status = 'active')`,
        [schoolId]
      );

      const activeCount = Number(countRows[0]?.active_count || 0);

      if (activeCount >= maxStudents) {
        return res.status(403).json({
          code: "LIMIT_REACHED",
          limit_type: "max_students",
          message: `Student limit reached (${activeCount}/${maxStudents}). Upgrade your plan to add more students.`,
          current: activeCount,
          limit: maxStudents,
          plan: plan.name
        });
      }

      req.plan = plan;
      req.features = features;
      next();
    } catch (err) {
      console.error("enforceMaxStudents error:", err);
      res.status(500).json({ message: "Plan limit check failed" });
    }
  };
}

module.exports = { enforceMaxStudents };
