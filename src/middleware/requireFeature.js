const db = require("../config/db");

function normalizeFeatures(featuresJson) {
  if (!featuresJson) return {};
  if (typeof featuresJson === "object") return featuresJson;
  if (typeof featuresJson === "string") {
    try {
      const parsed = JSON.parse(featuresJson);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_err) {
      return {};
    }
  }
  return {};
}

module.exports = function requireFeature(featureKey) {
  return async (req, res, next) => {
    try {
      const role = String(req.user?.role || "").toLowerCase();
      if (role === "super_admin") {
        return next();
      }

      const schoolId = req.schoolId;
      const sub = req.subscription;

      if (!schoolId || !sub) {
        return res.status(500).json({ message: "Subscription not loaded" });
      }

      const [planRows] = await db.query(
        `SELECT id, name, features_json
         FROM plans
         WHERE id = ? AND status='active'
         LIMIT 1`,
        [sub.plan_id]
      );

      const plan = planRows[0];

      if (!plan) {
        return res.status(402).json({
          code: "PLAN_NOT_FOUND",
          message: "Plan not found"
        });
      }

      const features = normalizeFeatures(plan.features_json);
      const allowed = !!features[featureKey];

      if (!allowed) {
        return res.status(403).json({
          code: "FEATURE_LOCKED",
          feature: featureKey,
          plan: plan.name,
          message: "Feature not available on current plan"
        });
      }

      req.plan = plan;
      req.features = features;

      next();
    } catch (err) {
      console.error("requireFeature error:", err);
      res.status(500).json({ message: "Feature gate failed" });
    }
  };
};
