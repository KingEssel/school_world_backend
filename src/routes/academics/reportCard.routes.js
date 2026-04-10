const router = require("express").Router();
const controller = require("../../controllers/academics/reportCard.controller");

// Example:
// GET /api/academics/report-cards/123/pdf?class_id=1&term_id=1&academic_year_id=2
router.get("/:studentId/pdf", controller.generateStudentReportCardPdf);

module.exports = router;
