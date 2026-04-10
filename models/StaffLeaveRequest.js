module.exports = (sequelize, DataTypes) => {
  const StaffLeaveRequest = sequelize.define(
    "StaffLeaveRequest",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },
      leave_type_id: { type: DataTypes.INTEGER, allowNull: false },

      start_date: { type: DataTypes.DATEONLY, allowNull: false },
      end_date: { type: DataTypes.DATEONLY, allowNull: false },
      total_days: { type: DataTypes.INTEGER, allowNull: true },

      reason: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "cancelled"),
        allowNull: false,
        defaultValue: "pending"
      },

      requested_at: { type: DataTypes.DATE, allowNull: true },
      reviewed_by: { type: DataTypes.INTEGER, allowNull: true },
      reviewed_at: { type: DataTypes.DATE, allowNull: true },
      review_note: { type: DataTypes.STRING(255), allowNull: true }
    },
    {
      tableName: "staff_leave_requests",
      timestamps: false,
      underscored: true
    }
  );

  StaffLeaveRequest.associate = (db) => {
    StaffLeaveRequest.belongsTo(db.School, { foreignKey: "school_id" });
    StaffLeaveRequest.belongsTo(db.Staff, { foreignKey: "staff_id" });
    StaffLeaveRequest.belongsTo(db.LeaveType, { foreignKey: "leave_type_id" });
    StaffLeaveRequest.belongsTo(db.User, { foreignKey: "reviewed_by" });
  };

  return StaffLeaveRequest;
};
