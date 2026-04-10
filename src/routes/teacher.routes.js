const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const ctrl = require("../controllers/teacher.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/class", ctrl.assignClass);
router.post("/subject", ctrl.assignSubject);
router.post("/class-assign", ctrl.assignClass);
router.post("/subject-assign", ctrl.assignSubject);
router.get("/class-assignments", ctrl.listClassAssignments);
router.get("/subject-assignments", ctrl.listSubjectAssignments);

module.exports = router;
