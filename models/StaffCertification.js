module.exports = (sequelize, DataTypes) => {
  const StaffCertification = sequelize.define(
    "StaffCertification",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      name: { type: DataTypes.STRING(180), allowNull: false },
      authority: { type: DataTypes.STRING(180), allowNull: true },
      license_no: { type: DataTypes.STRING(80), allowNull: true },
      issue_date: { type: DataTypes.DATEONLY, allowNull: true },
      expiry_date: { type: DataTypes.DATEONLY, allowNull: true },
      document_url: { type: DataTypes.TEXT, allowNull: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_certifications",
      timestamps: false,
      underscored: true
    }
  );

  StaffCertification.associate = (db) => {
    if (db.School) StaffCertification.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Staff) StaffCertification.belongsTo(db.Staff, { foreignKey: "staff_id" });
  };

  return StaffCertification;
};
