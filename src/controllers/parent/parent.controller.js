const { ensureModelsOr503 } = require("../../utils/getModels");
const { generateStudentReportCardPdf } = require("../academics/reportCard.controller");

async function ensureParentOwnsStudent({ ParentStudent, parentId, schoolId, studentId }) {
  const mapping = await ParentStudent.findOne({
    where: {
      parent_id: parentId,
      student_id: studentId,
      school_id: schoolId
    }
  });

  return Boolean(mapping);
}

exports.getChildren = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const parentId = req.user.id;
    const schoolId = req.schoolId;

    const ParentStudent = db.ParentStudent;
    const Student = db.Student;

    if (!ParentStudent || !Student) {
      return res.status(500).json({ message: "ParentStudent/Student model mapping missing" });
    }

    const children = await ParentStudent.findAll({
      where: {
        parent_id: parentId,
        school_id: schoolId
      },
      include: [{ model: Student }]
    });

    return res.json(children);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getReportCard = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const parentId = req.user.id;
    const schoolId = req.schoolId;
    const studentId = Number(req.params.studentId);

    const ParentStudent = db.ParentStudent;
    if (!ParentStudent) {
      return res.status(500).json({ message: "ParentStudent model mapping missing" });
    }

    const owns = await ensureParentOwnsStudent({
      ParentStudent,
      parentId,
      schoolId,
      studentId
    });

    if (!owns) {
      return res.status(403).json({ message: "You are not allowed to view this student's report card" });
    }

    return generateStudentReportCardPdf(req, res);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const { studentId } = req.params;
    const schoolId = req.schoolId;
    const parentId = req.user.id;

    const ParentStudent = db.ParentStudent;
    const AttendanceSummary = db.AttendanceSummary;

    if (!ParentStudent || !AttendanceSummary) {
      return res.status(500).json({ message: "ParentStudent/AttendanceSummary model mapping missing" });
    }

    const owns = await ensureParentOwnsStudent({
      ParentStudent,
      parentId,
      schoolId,
      studentId: Number(studentId)
    });

    if (!owns) {
      return res.status(403).json({ message: "You are not allowed to view this student's attendance" });
    }

    const attendance = await AttendanceSummary.findOne({
      where: {
        student_id: studentId,
        school_id: schoolId
      }
    });

    return res.json(attendance);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getResults = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const { studentId } = req.params;
    const schoolId = req.schoolId;
    const parentId = req.user.id;

    const ParentStudent = db.ParentStudent;
    const ExamScore = db.ExamScore;

    if (!ParentStudent || !ExamScore) {
      return res.status(500).json({ message: "ParentStudent/ExamScore model mapping missing" });
    }

    const owns = await ensureParentOwnsStudent({
      ParentStudent,
      parentId,
      schoolId,
      studentId: Number(studentId)
    });

    if (!owns) {
      return res.status(403).json({ message: "You are not allowed to view this student's results" });
    }

    const results = await ExamScore.findAll({
      where: {
        student_id: studentId,
        school_id: schoolId
      }
    });

    return res.json(results);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
