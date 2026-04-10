module.exports = (sequelize, DataTypes) => {
  const ExamScore = sequelize.define(
    "ExamScore",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      student_id: { type: DataTypes.INTEGER, allowNull: false },
      class_id: { type: DataTypes.INTEGER, allowNull: false },
      term_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },
      midterm_score: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      endterm_score: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      total_score: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      grade: { type: DataTypes.INTEGER, allowNull: true },
      position: { type: DataTypes.INTEGER, allowNull: true }
    },
    {
      tableName: "exam_scores",
      timestamps: false,
      underscored: true
    }
  );

  ExamScore.associate = (db) => {
    if (db.School) ExamScore.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Class) ExamScore.belongsTo(db.Class, { foreignKey: "class_id" });
    if (db.AcademicYear) ExamScore.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
  };

  return ExamScore;
};
