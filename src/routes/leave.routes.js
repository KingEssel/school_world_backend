const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const ctrl = require("../controllers/leave.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/type", ctrl.createType);
router.post("/types", ctrl.createType);
router.get("/types", ctrl.listTypes);
router.post("/request", ctrl.request);
router.post("/requests", ctrl.request);
router.get("/requests", ctrl.listRequests);
router.patch("/requests/:id/review", ctrl.review);

module.exports = router;
