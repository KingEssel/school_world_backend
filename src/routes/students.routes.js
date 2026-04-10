const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSubscription = require("../middleware/requireSubscription");
const requirePermission = require("../middleware/requirePermission");
const { enforceMaxStudents } = require("../middleware/enforcePlanLimits");
const {
  createStudent,
  getStudents,
  getGuardians,
  getStudentsByClass,
  updateStudent,
  deleteStudent
} = require("../controllers/students.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSubscription);

router.post("/", requirePermission("students.create"), enforceMaxStudents(), createStudent);
router.get("/guardians", requirePermission("students.view"), getGuardians);
router.get("/", requirePermission("students.view"), getStudents);
router.get("/by-class", requirePermission("students.view"), getStudentsByClass);
router.put("/:id", requirePermission("students.create"), updateStudent);
router.delete("/:id", requirePermission("students.create"), deleteStudent);

module.exports = router;
