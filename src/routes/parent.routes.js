const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const controller = require("../controllers/parent/parent.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.get("/children", controller.getChildren);
router.get("/report-card/:studentId", controller.getReportCard);
router.get("/attendance/:studentId", controller.getAttendance);
router.get("/results/:studentId", controller.getResults);

module.exports = router;
