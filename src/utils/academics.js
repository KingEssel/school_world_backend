const { ensureModelsOr503 } = require("./getModels");

async function getActiveAcademicYearOr400(req, res) {
  const db = ensureModelsOr503(res);
  if (!db) return null;

  const schoolId = req.schoolId;
  const year = await db.AcademicYear.findOne({
    where: { school_id: schoolId, is_active: true }
  });

  if (!year) {
    res.status(400).json({ message: "No active academic year for this school" });
    return null;
  }
  return year;
}

module.exports = { getActiveAcademicYearOr400 };
