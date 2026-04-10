const db = require("../config/db");

/* SALES - LAST 30 DAYS */
exports.getSalesAnalytics = async (req, res) => {
  try {
    const schoolId = req.user?.school_id;

    if (!schoolId) {
      return res.status(400).json({ message: "school_id missing" });
    }

    const today = new Date();
    const toDate = today.toISOString().slice(0, 10);

    const past = new Date();
    past.setDate(today.getDate() - 30);
    const fromDate = past.toISOString().slice(0, 10);

    const [rows] = await db.query(
      `
      SELECT DATE(payment_date) AS bucket,
             COUNT(*) AS count
      FROM payments
      WHERE school_id = ?
        AND payment_date BETWEEN ? AND ?
      GROUP BY DATE(payment_date)
      ORDER BY DATE(payment_date) ASC
      `,
      [schoolId, fromDate, toDate]
    );

    return res.json(rows);

  } catch (error) {
    console.error("Sales error:", error);
    return res.status(500).json({ message: "Failed to load sales analytics" });
  }
};


/* REVENUE - LAST 30 DAYS */
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const schoolId = req.user?.school_id;

    if (!schoolId) {
      return res.status(400).json({ message: "school_id missing" });
    }

    const today = new Date();
    const toDate = today.toISOString().slice(0, 10);

    const past = new Date();
    past.setDate(today.getDate() - 30);
    const fromDate = past.toISOString().slice(0, 10);

    const [rows] = await db.query(
      `
      SELECT DATE(payment_date) AS bucket,
             COALESCE(SUM(amount_paid), 0) AS total
      FROM payments
      WHERE school_id = ?
        AND payment_date BETWEEN ? AND ?
      GROUP BY DATE(payment_date)
      ORDER BY DATE(payment_date) ASC
      `,
      [schoolId, fromDate, toDate]
    );

    return res.json(rows);

  } catch (error) {
    console.error("Revenue error:", error);
    return res.status(500).json({ message: "Failed to load revenue analytics" });
  }
};


/* TOP PRODUCTS - BASED ON PLAN SUBSCRIPTIONS */
exports.getTopProducts = async (req, res) => {
  try {
    const schoolId = req.user?.school_id;

    if (!schoolId) {
      return res.status(400).json({ message: "school_id missing" });
    }

    const [rows] = await db.query(
      `
      SELECT p.name AS product_name,
             COUNT(*) AS total_sold
      FROM subscriptions s
      JOIN plans p ON p.id = s.plan_id
      WHERE s.school_id = ?
      GROUP BY p.id, p.name
      ORDER BY total_sold DESC
      LIMIT 5
      `,
      [schoolId]
    );

    return res.json(rows);

  } catch (error) {
    console.error("Top products error:", error);
    return res.status(500).json({ message: "Failed to load top products" });
  }
};
