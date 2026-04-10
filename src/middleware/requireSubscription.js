const db = require("../config/db");

module.exports = async function requireSubscription(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const role = String(req.user.role || "").toLowerCase();
    if (role === "super_admin") {
      return next();
    }

    const schoolId = req.schoolId;
    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const [rows] = await db.query(
      `SELECT id, status, start_date, end_date, trial_end_date, plan_id
       FROM subscriptions
       WHERE school_id = ?
       ORDER BY id DESC
       LIMIT 1`,
      [schoolId]
    );

    const sub = rows[0];
    if (!sub) {
      return res.status(402).json({
        code: "SUBSCRIPTION_REQUIRED",
        message: "Subscription required"
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    const trialValid =
      sub.status === "trial" &&
      (!sub.trial_end_date || String(sub.trial_end_date).slice(0, 10) >= today);

    const activeValid =
      sub.status === "active" &&
      (!sub.end_date || String(sub.end_date).slice(0, 10) >= today);

    const pastDueValid = sub.status === "past_due";

    if (!trialValid && !activeValid && !pastDueValid) {
      return res.status(402).json({
        code: "SUBSCRIPTION_REQUIRED",
        message: "Subscription required"
      });
    }

    if (sub.status === "trial" && sub.trial_end_date) {
      const trialEnd = String(sub.trial_end_date).slice(0, 10);
      if (today > trialEnd) {
        return res.status(402).json({
          code: "SUBSCRIPTION_REQUIRED",
          message: "Subscription required"
        });
      }
    }

    req.subscription = sub;
    return next();
  } catch (err) {
    console.error("requireSubscription error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
