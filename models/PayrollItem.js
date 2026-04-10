module.exports = (sequelize, DataTypes) => {
  const PayrollItem = sequelize.define(
    "PayrollItem",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      payroll_run_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      basic_salary: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      allowances: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      deductions: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      net_pay: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },

      payment_method: { type: DataTypes.ENUM("cash", "bank_transfer", "momo"), allowNull: true },
      payment_reference: { type: DataTypes.STRING(120), allowNull: true },
      paid_at: { type: DataTypes.DATE, allowNull: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "payroll_items",
      timestamps: false,
      underscored: true
    }
  );

  PayrollItem.associate = (db) => {
    PayrollItem.belongsTo(db.School, { foreignKey: "school_id" });
    PayrollItem.belongsTo(db.PayrollRun, { foreignKey: "payroll_run_id" });
    PayrollItem.belongsTo(db.Staff, { foreignKey: "staff_id" });
    PayrollItem.hasMany(db.PayrollItemLine, { foreignKey: "payroll_item_id" });
  };

  return PayrollItem;
};
