module.exports = (sequelize, DataTypes) => {
  const AnnualSchoolCensus = sequelize.define(
    "AnnualSchoolCensus",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      academic_year_id: { type: DataTypes.INTEGER, allowNull: false },
      status: {
        type: DataTypes.ENUM("draft", "submitted"),
        allowNull: false,
        defaultValue: "draft"
      },
      submitted_at: { type: DataTypes.DATE, allowNull: true },
      total_students: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      male_students: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      female_students: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      total_staff: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      total_teaching_staff: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      total_non_teaching_staff: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      school_profile: { type: DataTypes.JSON, allowNull: true },
      student_statistics: { type: DataTypes.JSON, allowNull: true },
      staff_statistics: { type: DataTypes.JSON, allowNull: true },
      infrastructure: { type: DataTypes.JSON, allowNull: true },
      facilities: { type: DataTypes.JSON, allowNull: true },
      special_programs: { type: DataTypes.JSON, allowNull: true },
      financial_data: { type: DataTypes.JSON, allowNull: true },
      created_by: { type: DataTypes.INTEGER, allowNull: true },
      updated_by: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false }
    },
    {
      tableName: "annual_school_census",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: true
    }
  );

  AnnualSchoolCensus.associate = (db) => {
    if (db.School) AnnualSchoolCensus.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.AcademicYear) {
      AnnualSchoolCensus.belongsTo(db.AcademicYear, { foreignKey: "academic_year_id" });
    }
  };

  return AnnualSchoolCensus;
};
