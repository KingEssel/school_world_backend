const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const { setActiveAcademicYear } = require("../controllers/academicYears.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.put("/set-active", setActiveAcademicYear);

module.exports = router;
