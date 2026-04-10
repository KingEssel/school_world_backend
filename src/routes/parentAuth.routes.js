const router = require("express").Router();
const { login } = require("../controllers/parent/parentAuth.controller");

router.post("/login", login);

module.exports = router;
