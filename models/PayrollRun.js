module.exports = (sequelize, DataTypes) => {
  const PayrollRun = sequelize.define(
    "PayrollRun",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },

      period_year: { type: DataTypes.INTEGER, allowNull: false },
      period_month: { type: DataTypes.INTEGER, allowNull: false },

      run_status: {
        type: DataTypes.ENUM("draft", "finalized", "paid", "cancelled"),
        allowNull: false,
        defaultValue: "draft"
      },

      created_by: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
      finalized_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "payroll_runs",
      timestamps: false,
      underscored: true
    }
  );

  PayrollRun.associate = (db) => {
    PayrollRun.belongsTo(db.School, { foreignKey: "school_id" });
    PayrollRun.belongsTo(db.User, { foreignKey: "created_by" });
    PayrollRun.hasMany(db.PayrollItem, { foreignKey: "payroll_run_id" });
  };

  return PayrollRun;
};
