module.exports = (sequelize, DataTypes) => {
  const LeaveType = sequelize.define(
    "LeaveType",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },

      name: { type: DataTypes.STRING(120), allowNull: false },
      paid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      max_days_per_year: { type: DataTypes.INTEGER, allowNull: true },

      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "leave_types",
      timestamps: false,
      underscored: true
    }
  );

  LeaveType.associate = (db) => {
    if (db.School) LeaveType.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.StaffLeaveRequest) LeaveType.hasMany(db.StaffLeaveRequest, { foreignKey: "leave_type_id" });
  };

  return LeaveType;
};
