module.exports = function resolveTenant(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const role = String(req.user.role || "").toLowerCase();

    if (role === "super_admin") {
      req.schoolId = null;
      return next();
    }

    if (role === "school_admin") {
      if (!req.user.school_id) {
        return res.status(400).json({ message: "No school selected" });
      }
      req.schoolId = req.user.school_id;
      return next();
    }

    if (!req.user.school_id) {
      return res.status(400).json({ message: "No school selected" });
    }

    req.schoolId = req.user.school_id;
    return next();
  } catch (err) {
    console.error("resolveTenant error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
