const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSchool = require("../middleware/requireSchool");
const { calculateClassPositions } = require("../controllers/examScores.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSchool);

router.post("/calculate-positions", calculateClassPositions);

module.exports = router;
