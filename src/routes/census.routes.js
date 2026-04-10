const router = require("express").Router();
const census = require("../controllers/census.controller");
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.get("/current", census.getCurrent);
router.put("/current", census.updateCurrent);
router.post("/current/submit", census.submitCurrent);

module.exports = router;
