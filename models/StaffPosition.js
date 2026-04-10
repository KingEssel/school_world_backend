module.exports = (sequelize, DataTypes) => {
  const StaffPosition = sequelize.define(
    "StaffPosition",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      is_teaching_role: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: true },
      updated_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_positions",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      underscored: true
    }
  );

  StaffPosition.associate = (db) => {
    if (db.School) StaffPosition.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.StaffEmployment) StaffPosition.hasMany(db.StaffEmployment, { foreignKey: "position_id" });
  };

  return StaffPosition;
};
