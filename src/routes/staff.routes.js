const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const ctrl = require("../controllers/staff.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/", ctrl.create);
router.get("/", ctrl.list);
router.get("/:id", ctrl.getOne);
router.put("/:id", ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
