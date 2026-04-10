module.exports = (sequelize, DataTypes) => {
  const TeacherClassAssignment = sequelize.define(
    "TeacherClassAssignment",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },

      staff_id: { type: DataTypes.INTEGER, allowNull: false },
      class_id: { type: DataTypes.INTEGER, allowNull: false },

      role: {
        type: DataTypes.ENUM("class_teacher", "assistant", "substitute", "co_teacher"),
        allowNull: false,
        defaultValue: "class_teacher"
      },
      start_date: { type: DataTypes.DATEONLY, allowNull: true },
      end_date: { type: DataTypes.DATEONLY, allowNull: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "teacher_class_assignments",
      timestamps: false,
      underscored: true
    }
  );

  TeacherClassAssignment.associate = (db) => {
    if (db.School) TeacherClassAssignment.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.AcademicYear) TeacherClassAssignment.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
    if (db.Staff) TeacherClassAssignment.belongsTo(db.Staff, { foreignKey: "staff_id" });
    if (db.Class) TeacherClassAssignment.belongsTo(db.Class, { foreignKey: "class_id" });
  };

  return TeacherClassAssignment;
};
