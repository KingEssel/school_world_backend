const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const {
  assignStudent,
  getAssignments,
  promoteStudent
} = require("../controllers/classAssignment.controller");

router.use(requireAuth);
router.use(resolveTenant);

router.post("/", assignStudent);
router.get("/", getAssignments);
router.post("/promote", promoteStudent);

module.exports = router;
