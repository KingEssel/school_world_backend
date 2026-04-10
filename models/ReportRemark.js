module.exports = (sequelize, DataTypes) => {
  const ReportRemark = sequelize.define(
    "ReportRemark",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      student_id: { type: DataTypes.INTEGER, allowNull: false },
      class_id: { type: DataTypes.INTEGER, allowNull: false },
      term_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },
      teacher_remark: { type: DataTypes.TEXT, allowNull: true },
      headteacher_remark: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
      updated_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "report_remarks",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: true
    }
  );

  ReportRemark.associate = (db) => {
    if (db.School) ReportRemark.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Class) ReportRemark.belongsTo(db.Class, { foreignKey: "class_id" });
    if (db.AcademicYear) ReportRemark.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
  };

  return ReportRemark;
};
