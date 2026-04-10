const pool = require("../config/db");

function buildPermissionMiddleware(permissionKey) {
  return async (req, res, next) => {
    try {
      const role = String(req.user.role || "").toLowerCase();
      if (
        role === "super_admin" ||
        role === "admin" ||
        role === "school_admin"
      ) {
        return next();
      }

      if (!req.user.role_id) {
        return res.status(403).json({ message: "Missing role assignment" });
      }

      if (!req.permissions) {
        try {
          const [rows] = await pool.query(
            `SELECT p.key
             FROM role_permissions rp
             INNER JOIN permissions p ON p.id = rp.permission_id
             WHERE rp.role_id = ?`,
            [req.user.role_id]
          );

          req.permissions = new Set(rows.map((row) => row.key));
        } catch (err) {
          if (err.code === "ER_NO_SUCH_TABLE") {
            req.permissions = new Set();
          } else {
            throw err;
          }
        }
      }

      if (!req.permissions.has(permissionKey)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      return next();
    } catch (error) {
      console.error("PERMISSION CHECK ERROR:", error);
      return res.status(500).json({ message: "Server error" });
    }
  };
}

module.exports = buildPermissionMiddleware;
