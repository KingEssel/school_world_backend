const db = require("../config/db");

/**
 * Enforces max_users plan limit for a tenant (school).
 * Counts non-super_admin users in that school by default.
 *
 * Usage:
 *   router.post("/users", requireAuth, resolveTenant, requireSubscription, enforceMaxUsers(), handler)
 */
function enforceMaxUsers() {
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

      // Parse features_json if returned as string
      let features = plan.features_json || {};
      if (typeof features === "string") {
        try { features = JSON.parse(features); } catch (e) { features = {}; }
      }

      const maxUsers = Number(features.max_users);

      // If missing/invalid/<=0 => unlimited
      if (!maxUsers || Number.isNaN(maxUsers) || maxUsers <= 0) {
        req.plan = plan;
        req.features = features;
        return next();
      }

      // Count users in school (exclude super_admin if you have global super admins)
      const [countRows] = await db.query(
        `SELECT COUNT(*) AS user_count
         FROM users
         WHERE school_id = ?
           AND role <> 'super_admin'`,
        [schoolId]
      );

      const userCount = Number(countRows[0]?.user_count || 0);

      if (userCount >= maxUsers) {
        return res.status(403).json({
          code: "LIMIT_REACHED",
          limit_type: "max_users",
          message: `User limit reached (${userCount}/${maxUsers}). Upgrade your plan to add more staff accounts.`,
          current: userCount,
          limit: maxUsers,
          plan: plan.name
        });
      }

      req.plan = plan;
      req.features = features;
      next();
    } catch (err) {
      console.error("enforceMaxUsers error:", err);
      res.status(500).json({ message: "User limit check failed" });
    }
  };
}

module.exports = { enforceMaxUsers };
