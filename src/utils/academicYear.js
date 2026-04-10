const { getModels } = require("./getModels");

exports.getActiveYear = async (schoolId) => {
  const db = getModels();
  if (!db) return null;

  return db.AcademicYear.findOne({
    where: { school_id: schoolId, is_active: true }
  });
};
