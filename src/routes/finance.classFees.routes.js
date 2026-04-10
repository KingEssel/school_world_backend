const express = require("express");
const router = express.Router();

const controller = require("../controllers/finance.classFees.controller");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/class-fees", controller.createClassFee);
router.get("/class-fees", controller.getClassFees);

module.exports = router;
