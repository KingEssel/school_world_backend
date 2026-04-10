const express = require("express");
const router = express.Router();

const analyticsController = require("../controllers/analytics.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.get("/sales", authMiddleware, analyticsController.getSalesAnalytics);
router.get("/revenue", authMiddleware, analyticsController.getRevenueAnalytics);
router.get("/top-products", authMiddleware, analyticsController.getTopProducts);

module.exports = router;
