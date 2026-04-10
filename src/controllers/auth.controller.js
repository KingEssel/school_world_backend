const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      school_id: user.school_id
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

/* =========================
   REGISTER
========================= */
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, role, school_id } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: "full_name, email, password are required"
      });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length) {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const userRole = role || "school_admin";
    const userSchoolId = school_id || null;

    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role, school_id) VALUES (?, ?, ?, ?, ?)",
      [full_name, email, hashed, userRole, userSchoolId]
    );

    const user = {
      id: result.insertId,
      email,
      role: userRole,
      school_id: userSchoolId
    };

    const token = signToken(user);

    res.status(201).json({ user, token });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   LOGIN
========================= */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "email and password required"
      });
    }

    const [rows] = await pool.query(
      "SELECT id, email, role, school_id, password_hash FROM users WHERE email = ?",
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const userRow = rows[0];

    const valid = await bcrypt.compare(
      password,
      userRow.password_hash
    );

    if (!valid) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const user = {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      school_id: userRow.school_id
    };

    const token = signToken(user);

    res.json({ user, token });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.me = async (req, res) => {
  try {
    let userRows;
    try {
      [userRows] = await pool.query(
        "SELECT id, full_name, email, role, school_id, role_id FROM users WHERE id = ? LIMIT 1",
        [req.user.id]
      );
    } catch (err) {
      if (err.code === "ER_BAD_FIELD_ERROR" && err.sqlMessage?.includes("role_id")) {
        [userRows] = await pool.query(
          "SELECT id, full_name, email, role, school_id FROM users WHERE id = ? LIMIT 1",
          [req.user.id]
        );
      } else {
        throw err;
      }
    }
    if (!userRows.length) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = { ...userRows[0], role_id: userRows[0].role_id || null };

    let permissions = [];
    if (user.role_id) {
      try {
        const [permissionRows] = await pool.query(
          `SELECT p.key
           FROM role_permissions rp
           INNER JOIN permissions p ON p.id = rp.permission_id
           WHERE rp.role_id = ?`,
          [user.role_id]
        );
        permissions = permissionRows.map((item) => item.key);
      } catch (err) {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      }
    }

    if ((user.role === "admin" || user.role === "school_admin" || user.role === "super_admin") && permissions.length === 0) {
      permissions = [
        "dashboard.view",
        "students.view",
        "students.create",
        "users.view",
        "users.create",
        "analytics.view",
        "notifications.view",
        "billing.view",
        "billing.manage"
      ];
    }

    let schools = [];

    if (user.role === "super_admin") {
      const [allSchoolRows] = await pool.query("SELECT id, name FROM schools ORDER BY name ASC");
      schools = allSchoolRows || [];
    } else {
      const schoolMap = new Map();
      if (user.school_id) {
        const [primarySchoolRows] = await pool.query(
          "SELECT id, name FROM schools WHERE id = ? LIMIT 1",
          [user.school_id]
        );
        if (primarySchoolRows.length) schoolMap.set(primarySchoolRows[0].id, primarySchoolRows[0]);
      }
      try {
        const [memberSchoolRows] = await pool.query(
          `SELECT s.id, s.name
           FROM user_schools us
           INNER JOIN schools s ON s.id = us.school_id
           WHERE us.user_id = ?`,
          [user.id]
        );
        for (const school of memberSchoolRows) schoolMap.set(school.id, school);
      } catch (err) {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      }
      schools = Array.from(schoolMap.values());
    }

    const selectedSchoolId = req.headers["x-school-id"] || user.school_id || null;
    let subscription = null;
    if (selectedSchoolId) {
      try {
        let subRows;
        try {
          [subRows] = await pool.query(
            `SELECT s.id, s.status, s.start_date, s.end_date, p.id AS plan_id, p.code AS plan_code, p.name AS plan_name
             FROM subscriptions s
             LEFT JOIN plans p ON p.id = s.plan_id
             WHERE s.school_id = ?
               AND s.status IN ('active', 'trial', 'past_due')
             ORDER BY s.created_at DESC
             LIMIT 1`,
            [selectedSchoolId]
          );
        } catch (subErr) {
          if (subErr.code === "ER_BAD_FIELD_ERROR" && subErr.sqlMessage?.includes("p.code")) {
            [subRows] = await pool.query(
              `SELECT s.id, s.status, s.start_date, s.end_date, p.id AS plan_id, NULL AS plan_code, p.name AS plan_name
               FROM subscriptions s
               LEFT JOIN plans p ON p.id = s.plan_id
               WHERE s.school_id = ?
                 AND s.status IN ('active', 'trial', 'past_due')
               ORDER BY s.created_at DESC
               LIMIT 1`,
              [selectedSchoolId]
            );
          } else {
            throw subErr;
          }
        }
        subscription = subRows[0] || null;
      } catch (err) {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      }
    }

    let roleName = user.role || "User";
    if (user.role_id) {
      try {
        const [roleRows] = await pool.query(
          "SELECT name FROM roles WHERE id = ? LIMIT 1",
          [user.role_id]
        );
        if (roleRows.length) roleName = roleRows[0].name;
      } catch (err) {
        if (err.code !== "ER_NO_SUCH_TABLE") throw err;
      }
    }

    return res.json({
      user: {
        id: user.id,
        name: user.full_name || "",
        email: user.email,
        role: roleName
      },
      permissions,
      schools,
      subscription: subscription
        ? {
            id: subscription.id,
            status: subscription.status,
            start_date: subscription.start_date,
            end_date: subscription.end_date,
            plan: subscription.plan_id
              ? {
                  id: subscription.plan_id,
                  code: subscription.plan_code,
                  name: subscription.plan_name
                }
              : null
          }
        : null
    });
  } catch (err) {
    console.error("ME ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
