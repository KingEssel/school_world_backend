const { ensureModelsOr503 } = require("../utils/getModels");

exports.calculateClassPositions = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const schoolId = req.schoolId;
    const { class_id, term_id, academic_year_id } = req.body || {};

    if (!schoolId) {
      return res.status(400).json({ message: "School context missing" });
    }

    if (!class_id || !term_id || !academic_year_id) {
      return res.status(400).json({
        message: "class_id, term_id and academic_year_id are required"
      });
    }

    const scores = await db.ExamScore.findAll({
      where: {
        school_id: schoolId,
        class_id,
        term_id,
        academic_year_id
      },
      order: [["total_score", "DESC"]]
    });

    let position = 1;

    for (const score of scores) {
      await score.update({ position });
      position++;
    }

    return res.json({ message: "Positions calculated successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
