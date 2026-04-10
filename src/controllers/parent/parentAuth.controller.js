let bcrypt;
try {
  bcrypt = require("bcryptjs");
} catch (_err) {
  bcrypt = require("bcrypt");
}

const jwt = require("jsonwebtoken");
const { ensureModelsOr503 } = require("../../utils/getModels");

exports.login = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const Parent = db.Parent;
    if (!Parent) {
      return res.status(500).json({ message: "Parent model not configured" });
    }

    const parent = await Parent.findOne({ where: { email } });

    if (!parent) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, parent.password_hash);

    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: parent.id,
        role: "parent",
        school_id: parent.school_id
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      parent: {
        id: parent.id,
        name: `${parent.first_name || ""} ${parent.last_name || ""}`.trim() || "Parent"
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
