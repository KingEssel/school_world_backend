const pool = require("../config/db");
const bcrypt = require("bcrypt");

exports.createUser = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    const { full_name, email, password, role } = req.body;

    if (!schoolId) {
      return res.status(400).json({ message: "school_id required" });
    }

    if (!full_name || !email || !password) {
      return res.status(400).json({ message: "full_name, email, password are required" });
    }

    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existing.length) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userRole = role || "staff";

    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, school_id)
       VALUES (?, ?, ?, ?, ?)`,
      [full_name, email, passwordHash, userRole, schoolId]
    );

    const [rows] = await pool.query(
      "SELECT id, full_name, email, role, school_id FROM users WHERE id = ? LIMIT 1",
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error("CREATE USER ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const schoolId = req.schoolId;
    if (!schoolId) {
      return res.status(400).json({ message: "school_id required" });
    }

    const [rows] = await pool.query(
      `SELECT id, full_name, email, role, school_id
       FROM users
       WHERE school_id = ?
       ORDER BY id DESC`,
      [schoolId]
    );

    return res.json(rows);
  } catch (err) {
    console.error("LIST USERS ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
