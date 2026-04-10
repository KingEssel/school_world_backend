const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSubscription = require("../middleware/requireSubscription");
const requirePermission = require("../middleware/requirePermission");
const {
  getNotifications,
  markNotificationsRead
} = require("../controllers/notifications.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSubscription);

router.get("/", requirePermission("notifications.view"), getNotifications);
router.post("/mark-read", requirePermission("notifications.view"), markNotificationsRead);

module.exports = router;
