module.exports = (sequelize, DataTypes) => {
  const StaffDocument = sequelize.define(
    "StaffDocument",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      doc_type: {
        type: DataTypes.ENUM("cv", "appointment_letter", "id_card", "certificate", "medical", "other"),
        allowNull: false,
        defaultValue: "other"
      },
      title: { type: DataTypes.STRING(180), allowNull: false },
      file_url: { type: DataTypes.TEXT, allowNull: false },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_documents",
      timestamps: false,
      underscored: true
    }
  );

  StaffDocument.associate = (db) => {
    if (db.School) StaffDocument.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Staff) StaffDocument.belongsTo(db.Staff, { foreignKey: "staff_id" });
  };

  return StaffDocument;
};
