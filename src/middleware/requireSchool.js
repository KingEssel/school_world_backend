module.exports = (req, res, next) => {
  if (!req.schoolId) {
    return res.status(400).json({ message: "School context missing" });
  }
  return next();
};
