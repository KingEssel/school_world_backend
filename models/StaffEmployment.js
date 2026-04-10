module.exports = (sequelize, DataTypes) => {
  const StaffEmployment = sequelize.define(
    "StaffEmployment",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },
      position_id: { type: DataTypes.INTEGER, allowNull: true },

      employment_type: {
        type: DataTypes.ENUM("full_time", "part_time", "contract", "national_service", "intern", "volunteer"),
        allowNull: false,
        defaultValue: "full_time"
      },
      start_date: { type: DataTypes.DATEONLY, allowNull: false },
      end_date: { type: DataTypes.DATEONLY, allowNull: true },

      department: { type: DataTypes.STRING(120), allowNull: true },
      base_salary: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
      salary_currency: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "GHS" },
      pay_frequency: {
        type: DataTypes.ENUM("monthly", "biweekly", "weekly", "daily"),
        allowNull: false,
        defaultValue: "monthly"
      },

      bank_name: { type: DataTypes.STRING(120), allowNull: true },
      bank_account_no: { type: DataTypes.STRING(60), allowNull: true },
      bank_account_name: { type: DataTypes.STRING(150), allowNull: true },

      status: { type: DataTypes.ENUM("active", "inactive", "ended"), allowNull: false, defaultValue: "active" },
      notes: { type: DataTypes.TEXT, allowNull: true },

      created_at: { type: DataTypes.DATE, allowNull: true },
      updated_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_employment",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: true
    }
  );

  StaffEmployment.associate = (db) => {
    if (db.School) StaffEmployment.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Staff) StaffEmployment.belongsTo(db.Staff, { foreignKey: "staff_id" });
    if (db.StaffPosition) StaffEmployment.belongsTo(db.StaffPosition, { foreignKey: "position_id" });
  };

  return StaffEmployment;
};
