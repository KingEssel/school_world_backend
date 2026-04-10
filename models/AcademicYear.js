module.exports = (sequelize, DataTypes) => {
  const AcademicYear = sequelize.define(
    "AcademicYear",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(20), allowNull: false },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "academic_years",
      timestamps: false,
      underscored: true
    }
  );

  AcademicYear.associate = (db) => {
    if (db.School) AcademicYear.belongsTo(db.School, { foreignKey: "school_id" });
  };

  return AcademicYear;
};
