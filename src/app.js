const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const dashboardRoutes = require("./routes/dashboard");
const dashboardSummaryRoutes = require("./routes/dashboard.routes");
const studentsRoutes = require("./routes/students.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const notificationsRoutes = require("./routes/notifications.routes");
const billingRoutes = require("./routes/billing.routes");
const financeRoutes = require("./routes/finance.routes");
const classFeesRoutes = require("./routes/finance.classFees.routes");
const usersRoutes = require("./routes/users.routes");
const classAssignmentRoutes = require("./routes/classAssignment.routes");
const classesRoute = require("./routes/classes.route");
const admissionsRoute = require("./routes/admissions.route");
const attendanceRoutes = require("./routes/attendance.routes");
const wellnessRoutes = require("./routes/wellness.routes");
const gradesRoutes = require("./routes/grades.routes");
const filesRoutes = require("./routes/files.routes");
const incidentsRoutes = require("./routes/incidents.routes");
const alumniRecordsRoutes = require("./routes/alumniRecords.routes");
const staffRoutes = require("./routes/staff.routes");
const teacherRoutes = require("./routes/teacher.routes");
const staffAttendanceRoutes = require("./routes/staffAttendance.routes");
const leaveRoutes = require("./routes/leave.routes");
const payrollRoutes = require("./routes/payroll.routes");
const examScoresRoutes = require("./routes/examScores.routes");
const reportCardRoutes = require("./routes/academics/reportCard.routes");
const parentAuthRoutes = require("./routes/parentAuth.routes");
const parentRoutes = require("./routes/parent.routes");
const censusRoutes = require("./routes/census.routes");
const academicYearsRoutes = require("./routes/academicYears.routes");
const settingsRoutes = require("./routes/settings.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, service: "school-backend" }));

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/dashboard", dashboardSummaryRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/finance", classFeesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/class-assignments", classAssignmentRoutes);
app.use("/api/classes", classesRoute);
app.use("/api/admissions", admissionsRoute);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/wellness", wellnessRoutes);
app.use("/api/grades", gradesRoutes);
app.use("/api/files", filesRoutes);
app.use("/api/incidents", incidentsRoutes);
app.use("/api/alumni-records", alumniRecordsRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/staff-attendance", staffAttendanceRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/exam-scores", examScoresRoutes);
app.use("/api/academics/report-cards", reportCardRoutes);
app.use("/api/parent-auth", parentAuthRoutes);
app.use("/api/parent", parentRoutes);
app.use("/api/census", censusRoutes);
app.use("/api/academic-years", academicYearsRoutes);
app.use("/api/settings", settingsRoutes);

app.use((req, res) => {
  return res.status(404).json({
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  console.error("UNHANDLED ERROR:", err);
  if (res.headersSent) return next(err);
  return res.status(err.status || 500).json({
    message: err.message || "Server error"
  });
});

module.exports = app;
