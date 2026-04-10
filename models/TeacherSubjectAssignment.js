module.exports = (sequelize, DataTypes) => {
  const TeacherSubjectAssignment = sequelize.define(
    "TeacherSubjectAssignment",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },

      staff_id: { type: DataTypes.INTEGER, allowNull: false },
      class_id: { type: DataTypes.INTEGER, allowNull: false },
      subject_id: { type: DataTypes.INTEGER, allowNull: false },

      periods_per_week: { type: DataTypes.INTEGER, allowNull: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "teacher_subject_assignments",
      timestamps: false,
      underscored: true
    }
  );

  TeacherSubjectAssignment.associate = (db) => {
    if (db.School) TeacherSubjectAssignment.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.AcademicYear) TeacherSubjectAssignment.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
    if (db.Staff) TeacherSubjectAssignment.belongsTo(db.Staff, { foreignKey: "staff_id" });
    if (db.Class) TeacherSubjectAssignment.belongsTo(db.Class, { foreignKey: "class_id" });
    if (db.Subject) TeacherSubjectAssignment.belongsTo(db.Subject, { foreignKey: "subject_id" });
  };

  return TeacherSubjectAssignment;
};
