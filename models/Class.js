module.exports = (sequelize, DataTypes) => {
  const Class = sequelize.define(
    "Class",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "classes",
      timestamps: false,
      underscored: true
    }
  );

  Class.associate = (db) => {
    if (db.School) Class.belongsTo(db.School, { foreignKey: "school_id" });
  };

  return Class;
};
