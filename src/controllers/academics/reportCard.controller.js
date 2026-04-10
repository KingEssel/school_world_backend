const renderReportCardPdf = require("../../utils/reportCardPdf");
const { ensureModelsOr503 } = require("../../utils/getModels");

// helpers
function safeNumber(n) {
  const x = Number(n);
  return Number.isFinite(x) ? x : 0;
}

function ordinal(n) {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return "-";
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1:
      return `${num}st`;
    case 2:
      return `${num}nd`;
    case 3:
      return `${num}rd`;
    default:
      return `${num}th`;
  }
}

/**
 * GET /api/academics/report-cards/:studentId/pdf?class_id=..&term_id=..&academic_year_id=..
 * Multi-tenant safe:
 * - school_id ALWAYS from req.schoolId
 */
exports.generateStudentReportCardPdf = async (req, res) => {
  try {
    const db = ensureModelsOr503(res);
    if (!db) return;

    const Op = db.Sequelize?.Op;
    const schoolId = req.schoolId;
    if (!schoolId) return res.status(400).json({ message: "school_id missing" });

    const studentId = Number(req.params.studentId);
    const classId = Number(req.query.class_id);
    const termId = Number(req.query.term_id);
    const academicYearId = Number(req.query.academic_year_id);

    if (!studentId || !classId || !termId || !academicYearId) {
      return res.status(400).json({
        message: "Missing required params: studentId, class_id, term_id, academic_year_id"
      });
    }

    // You may have different model names — adjust if needed
    const Student = db.Student;
    const Class = db.Class;
    const Subject = db.Subject;
    const ExamScore = db.ExamScore || db.exam_scores || db.ExamScores;
    const GradeMeaning = db.GradeMeaning || db.grade_meanings;
    const School = db.School || db.Schools;
    const Term = db.Term;
    const AcademicYear = db.AcademicYear;
    const ReportRemark = db.ReportRemark || db.report_remarks;
    const AttendanceSummary = db.AttendanceSummary || db.attendance_summary;

    if (!Student || !Class || !ExamScore) {
      return res.status(500).json({
        message:
          "Model mapping missing. Ensure Student, Class, ExamScore models exist in db exports."
      });
    }

    // Fetch school
    let schoolRow = null;
    if (School) {
      schoolRow = await School.findOne({ where: { id: schoolId } });
    }

    // Fetch student (tenant-safe)
    const student = await Student.findOne({
      where: { id: studentId, school_id: schoolId }
    });
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Fetch class (tenant-safe if you store school_id in classes)
    let klass = null;
    if (Class) {
      klass = await Class.findOne({
        where: {
          id: classId,
          ...(Class.rawAttributes?.school_id ? { school_id: schoolId } : {})
        }
      });
    }

    // Fetch term/year labels if available
    let term = null;
    if (Term) {
      term = await Term.findOne({
        where: {
          id: termId,
          ...(Term.rawAttributes?.school_id ? { school_id: schoolId } : {})
        }
      });
    }

    let ay = null;
    if (AcademicYear) {
      ay = await AcademicYear.findOne({
        where: {
          id: academicYearId,
          ...(AcademicYear.rawAttributes?.school_id ? { school_id: schoolId } : {})
        }
      });
    }

    // Fetch attendance summary
    let attendanceSummary = null;
    if (AttendanceSummary) {
      attendanceSummary = await AttendanceSummary.findOne({
        where: {
          school_id: schoolId,
          student_id: studentId,
          class_id: classId,
          term_id: termId,
          academic_year_id: academicYearId
        }
      });
    }

    // Fetch report remarks
    let remark = null;
    if (ReportRemark) {
      remark = await ReportRemark.findOne({
        where: {
          school_id: schoolId,
          student_id: studentId,
          class_id: classId,
          term_id: termId,
          academic_year_id: academicYearId
        }
      });
    }

    // Fetch the student's subject rows for this class/term/year (tenant-safe)
    const scoreRows = await ExamScore.findAll({
      where: {
        school_id: schoolId,
        student_id: studentId,
        class_id: classId,
        term_id: termId,
        academic_year_id: academicYearId
      },
      order: [["subject_id", "ASC"]],
      raw: true
    });

    if (!scoreRows.length) {
      return res.status(404).json({ message: "No scores found for this student in that term." });
    }

    // Resolve subject names
    let subjectMap = {};
    if (Subject) {
      const subjectIds = [...new Set(scoreRows.map((r) => r.subject_id).filter(Boolean))];
      if (subjectIds.length) {
        const where = {
          id: Op ? { [Op.in]: subjectIds } : subjectIds[0]
        };

        // Fallback for environments where Sequelize Op is unavailable
        let subjects = [];
        if (Op) {
          subjects = await Subject.findAll({
            where: {
              ...where,
              ...(Subject.rawAttributes?.school_id ? { school_id: schoolId } : {})
            },
            raw: true
          });
        } else {
          subjects = await Subject.findAll({
            where: {
              ...(Subject.rawAttributes?.school_id ? { school_id: schoolId } : {})
            },
            raw: true
          });
          subjects = subjects.filter((s) => subjectIds.includes(s.id));
        }

        subjectMap = subjects.reduce((acc, s) => {
          acc[s.id] = s.name || s.title || s.subject_name || `Subject ${s.id}`;
          return acc;
        }, {});
      }
    }

    const rows = scoreRows.map((r) => ({
      subject_name: subjectMap[r.subject_id] || `Subject ${r.subject_id}`,
      midterm_score: r.midterm_score ?? "",
      endterm_score: r.endterm_score ?? "",
      total_score: r.total_score ?? safeNumber(r.midterm_score) + safeNumber(r.endterm_score),
      grade: r.grade ?? ""
    }));

    // Totals + average (based on totals)
    const totalScore = rows.reduce((sum, r) => sum + safeNumber(r.total_score), 0);
    const averageScore = rows.length ? Math.round((totalScore / rows.length) * 100) / 100 : 0;

    // Position: prefer stored position column from any row
    const storedPos = scoreRows[0]?.position;
    const position = storedPos ? ordinal(storedPos) : "-";

    // Grade meanings for the school
    let gradeMeanings = [];
    if (GradeMeaning) {
      gradeMeanings = await GradeMeaning.findAll({
        where: { school_id: schoolId },
        order: [["grade", "ASC"]],
        raw: true
      });
    }

    const fullName =
      [student.first_name, student.middle_name, student.surname].filter(Boolean).join(" ").trim() ||
      student.full_name ||
      "Student";

    const schoolName = schoolRow?.name || "School";
    const schoolContact = [schoolRow?.address, schoolRow?.phone, schoolRow?.email]
      .filter(Boolean)
      .join(" | ");

    const className = klass?.name || klass?.title || `Class ${classId}`;
    const termName = term?.name || term?.title || `Term ${termId}`;
    const academicYearName = ay?.name || ay?.title || String(academicYearId);

    // Render PDF
    return renderReportCardPdf({
      res,
      schoolLogo: schoolRow?.logo_url,
      schoolName,
      schoolContact,
      studentName: fullName,
      studentIdLabel: student.student_code || student.student_id || String(studentId),
      className,
      termName,
      academicYearName,
      position,
      totalScore,
      averageScore,
      rows,
      teacherRemark: remark?.teacher_remark,
      attendance: {
        present: attendanceSummary?.days_present || 0,
        absent: attendanceSummary?.days_absent || 0,
        late: attendanceSummary?.days_late || 0
      },
      headteacherSignature: schoolRow?.headteacher_signature_url,
      gradeMeanings
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error generating PDF" });
  }
};
