const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const ctrl = require("../controllers/staffAttendance.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/", ctrl.mark);
router.get("/", ctrl.list);

module.exports = router;
