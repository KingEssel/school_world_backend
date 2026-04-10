const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const { getAcademicYears } = require("../controllers/academicYears.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.get("/academic_years", getAcademicYears);

module.exports = router;
