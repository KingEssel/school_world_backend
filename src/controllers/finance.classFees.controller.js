const db = require("../config/db");

exports.createClassFee = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { class_id, fee_item_id, term, amount } = req.body || {};

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    if (!class_id || !fee_item_id || !term || amount === undefined || amount === null) {
      return res.status(400).json({
        message: "class_id, fee_item_id, term and amount are required"
      });
    }

    const [year] = await db.query(
      `SELECT id
       FROM academic_years
       WHERE school_id = ?
         AND is_active = 1
       LIMIT 1`,
      [schoolId]
    );

    if (!year.length) {
      return res.status(400).json({ message: "No active academic year found" });
    }

    const academicYearId = year[0].id;

    await db.query(
      `INSERT INTO class_fees
       (school_id, academic_year_id, class_id, fee_item_id, term, amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [schoolId, academicYearId, class_id, fee_item_id, term, amount]
    );

    return res.json({ message: "Fee structure created successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getClassFees = async (req, res) => {
  try {
    const schoolId = req.schoolId;

    if (!schoolId) {
      return res.status(400).json({ message: "No school selected" });
    }

    const [rows] = await db.query(
      `SELECT
         c.name AS class,
         f.name AS fee,
         cf.term,
         cf.amount
       FROM class_fees cf
       JOIN classes c ON c.id = cf.class_id AND c.school_id = cf.school_id
       JOIN fee_items f ON f.id = cf.fee_item_id
       WHERE cf.school_id = ?
       ORDER BY c.name`,
      [schoolId]
    );

    return res.json(rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
