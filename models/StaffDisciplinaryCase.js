module.exports = (sequelize, DataTypes) => {
  const StaffDisciplinaryCase = sequelize.define(
    "StaffDisciplinaryCase",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      case_date: { type: DataTypes.DATEONLY, allowNull: false },
      case_type: { type: DataTypes.STRING(120), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      action_taken: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM("open", "closed"), allowNull: false, defaultValue: "open" },

      reported_by: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_disciplinary_cases",
      timestamps: false,
      underscored: true
    }
  );

  StaffDisciplinaryCase.associate = (db) => {
    StaffDisciplinaryCase.belongsTo(db.School, { foreignKey: "school_id" });
    StaffDisciplinaryCase.belongsTo(db.Staff, { foreignKey: "staff_id" });
    StaffDisciplinaryCase.belongsTo(db.User, { foreignKey: "reported_by" });
  };

  return StaffDisciplinaryCase;
};
