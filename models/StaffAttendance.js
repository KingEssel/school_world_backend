module.exports = (sequelize, DataTypes) => {
  const StaffAttendance = sequelize.define(
    "StaffAttendance",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      attendance_date: { type: DataTypes.DATEONLY, allowNull: false },
      status: {
        type: DataTypes.ENUM("present", "absent", "late", "excused", "on_leave"),
        allowNull: false,
        defaultValue: "present"
      },

      check_in_time: { type: DataTypes.TIME, allowNull: true },
      check_out_time: { type: DataTypes.TIME, allowNull: true },
      notes: { type: DataTypes.STRING(255), allowNull: true },

      recorded_by: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_attendance",
      timestamps: false,
      underscored: true
    }
  );

  StaffAttendance.associate = (db) => {
    StaffAttendance.belongsTo(db.School, { foreignKey: "school_id" });
    StaffAttendance.belongsTo(db.Staff, { foreignKey: "staff_id" });
    StaffAttendance.belongsTo(db.User, { foreignKey: "recorded_by" });
  };

  return StaffAttendance;
};
