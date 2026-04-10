const pool = require("../config/db");

exports.getNotifications = async (req, res) => {
  try {
    const unreadOnly = req.query.unreadOnly === "true";

    const sql = unreadOnly
      ? `SELECT *
         FROM notifications
         WHERE school_id = ? AND user_id = ? AND read_at IS NULL
         ORDER BY created_at DESC
         LIMIT 100`
      : `SELECT *
         FROM notifications
         WHERE school_id = ? AND user_id = ?
         ORDER BY created_at DESC
         LIMIT 100`;

    const [rows] = await pool.query(sql, [req.schoolId, req.user.id]);
    return res.json(rows);
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.json([]);
    }
    console.error("GET NOTIFICATIONS ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.markNotificationsRead = async (req, res) => {
  try {
    const { ids, all } = req.body;

    if (!all && (!Array.isArray(ids) || ids.length === 0)) {
      return res.status(400).json({ message: "Provide ids array or all=true" });
    }

    let result;
    if (all) {
      [result] = await pool.query(
        `UPDATE notifications
         SET read_at = NOW(), updated_at = NOW()
         WHERE school_id = ? AND user_id = ?`,
        [req.schoolId, req.user.id]
      );
    } else {
      const placeholders = ids.map(() => "?").join(",");
      [result] = await pool.query(
        `UPDATE notifications
         SET read_at = NOW(), updated_at = NOW()
         WHERE school_id = ? AND user_id = ? AND id IN (${placeholders})`,
        [req.schoolId, req.user.id, ...ids]
      );
    }

    return res.json({ updated: result.affectedRows || 0 });
  } catch (err) {
    if (err.code === "ER_NO_SUCH_TABLE") {
      return res.json({ updated: 0 });
    }
    console.error("MARK NOTIFICATIONS READ ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
