const express = require("express");
const router = express.Router();
const db = require("../config/db");

const requireAuth = require("../middleware/requireAuth");
const resolveTenant = require("../middleware/resolveTenant");
const requireSubscription = require("../middleware/requireSubscription");
const requireFeature = require("../middleware/requireFeature");

router.get(
  "/financial-summary",
  requireAuth,
  resolveTenant,
  requireSubscription,
  requireFeature("financial_dashboard"),
  async (req, res) => {
    try {
      const schoolId = req.schoolId;

      // Get active academic year
      const [ayRows] = await db.query(
        `SELECT id, name
         FROM academic_years
         WHERE school_id = ? AND is_active = 1
         LIMIT 1`,
        [schoolId]
      );

      const activeYear = ayRows[0];
      if (!activeYear) {
        return res.status(409).json({
          message: "No active academic year"
        });
      }

      const academicYearId = activeYear.id;

      // Total Expected Revenue
      const [expectedRows] = await db.query(
        `SELECT COALESCE(SUM(cf.amount), 0) AS total_expected
         FROM students s
         JOIN class_fees cf
           ON cf.class_id = s.class_id
          AND cf.academic_year_id = s.academic_year_id
         WHERE s.school_id = ?
           AND s.academic_year_id = ?
           AND s.status = 'active'`,
        [schoolId, academicYearId]
      );

      const totalExpected = Number(expectedRows[0].total_expected || 0);

      // Total Collected
      const [collectedRows] = await db.query(
        `SELECT COALESCE(SUM(amount_paid), 0) AS total_collected
         FROM payments
         WHERE school_id = ?
           AND academic_year_id = ?`,
        [schoolId, academicYearId]
      );

      const totalCollected = Number(collectedRows[0].total_collected || 0);

      // Monthly Trend
      const [monthlyTrend] = await db.query(
        `SELECT
            DATE_FORMAT(payment_date, '%Y-%m') AS month,
            SUM(amount_paid) AS revenue
         FROM payments
         WHERE school_id = ?
           AND academic_year_id = ?
         GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
         ORDER BY month`,
        [schoolId, academicYearId]
      );

      // Term Breakdown
      const [termBreakdown] = await db.query(
        `SELECT term, SUM(amount_paid) AS revenue
         FROM payments
         WHERE school_id = ?
           AND academic_year_id = ?
         GROUP BY term`,
        [schoolId, academicYearId]
      );

      // Class Breakdown
      const [classBreakdown] = await db.query(
        `SELECT
            c.name AS class_name,
            SUM(p.amount_paid) AS revenue
         FROM payments p
         JOIN students s ON p.student_id = s.id
         JOIN classes c ON s.class_id = c.id
         WHERE p.school_id = ?
           AND p.academic_year_id = ?
         GROUP BY c.name`,
        [schoolId, academicYearId]
      );

      res.json({
        academic_year: activeYear.name,
        total_expected: totalExpected,
        total_collected: totalCollected,
        total_outstanding: totalExpected - totalCollected,
        monthly_trend: monthlyTrend,
        term_breakdown: termBreakdown,
        class_breakdown: classBreakdown
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Dashboard error" });
    }
  }
);

module.exports = router;
