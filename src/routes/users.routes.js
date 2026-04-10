const router = require("express").Router();
const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSubscription = require("../middleware/requireSubscription");
const { enforceMaxUsers } = require("../middleware/enforceUserLimit");
const { createUser, listUsers } = require("../controllers/users.controller");

router.use(requireAuth);
router.use(resolveTenant);
router.use(requireSubscription);

router.post("/", enforceMaxUsers(), createUser);
router.get("/", listUsers);

module.exports = router;
