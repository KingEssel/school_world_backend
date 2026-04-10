const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSubscription = require("../middleware/requireSubscription");
const requirePermission = require("../middleware/requirePermission");
const { getDashboardSummary } = require("../controllers/dashboard.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSubscription);

router.get("/summary", requirePermission("dashboard.view"), getDashboardSummary);

module.exports = router;
