module.exports = (sequelize, DataTypes) => {
  const StaffQualification = sequelize.define(
    "StaffQualification",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      qualification_type: {
        type: DataTypes.ENUM("certificate", "diploma", "degree", "masters", "phd", "professional", "other"),
        allowNull: false,
        defaultValue: "degree"
      },
      title: { type: DataTypes.STRING(180), allowNull: false },
      institution: { type: DataTypes.STRING(180), allowNull: true },
      year_completed: { type: DataTypes.INTEGER, allowNull: true },
      grade: { type: DataTypes.STRING(60), allowNull: true },
      document_url: { type: DataTypes.TEXT, allowNull: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_qualifications",
      timestamps: false,
      underscored: true
    }
  );

  StaffQualification.associate = (db) => {
    if (db.School) StaffQualification.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Staff) StaffQualification.belongsTo(db.Staff, { foreignKey: "staff_id" });
  };

  return StaffQualification;
};
