module.exports = (sequelize, DataTypes) => {
  const PayrollItemLine = sequelize.define(
    "PayrollItemLine",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      payroll_item_id: { type: DataTypes.INTEGER, allowNull: false },

      line_type: { type: DataTypes.ENUM("allowance", "deduction"), allowNull: false },
      label: { type: DataTypes.STRING(120), allowNull: false },
      amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "payroll_item_lines",
      timestamps: false,
      underscored: true
    }
  );

  PayrollItemLine.associate = (db) => {
    PayrollItemLine.belongsTo(db.School, { foreignKey: "school_id" });
    PayrollItemLine.belongsTo(db.PayrollItem, { foreignKey: "payroll_item_id" });
  };

  return PayrollItemLine;
};
