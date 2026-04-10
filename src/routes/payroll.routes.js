const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const ctrl = require("../controllers/payroll.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/run", ctrl.createRun);
router.post("/runs", ctrl.createRun);
router.get("/runs", ctrl.listRuns);
router.patch("/runs/:id/finalize", ctrl.finalizeRun);
router.post("/item", ctrl.addItem);
router.post("/items", ctrl.addItem);
router.get("/items", ctrl.listItems);

module.exports = router;
