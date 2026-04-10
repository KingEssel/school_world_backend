module.exports = (sequelize, DataTypes) => {
  const AttendanceSummary = sequelize.define(
    "AttendanceSummary",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      student_id: { type: DataTypes.INTEGER, allowNull: false },
      class_id: { type: DataTypes.INTEGER, allowNull: false },
      term_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },
      days_present: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      days_absent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      days_late: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: DataTypes.DATE, allowNull: true },
      updated_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "attendance_summary",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: true
    }
  );

  AttendanceSummary.associate = (db) => {
    if (db.School) AttendanceSummary.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Class) AttendanceSummary.belongsTo(db.Class, { foreignKey: "class_id" });
    if (db.AcademicYear) AttendanceSummary.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
  };

  return AttendanceSummary;
};
