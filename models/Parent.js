module.exports = (sequelize, DataTypes) => {
  const Parent = sequelize.define(
    "Parent",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      first_name: { type: DataTypes.STRING(120), allowNull: true },
      last_name: { type: DataTypes.STRING(120), allowNull: true },
      email: { type: DataTypes.STRING(160), allowNull: false },
      password_hash: { type: DataTypes.STRING(255), allowNull: false }
    },
    {
      tableName: "parents",
      timestamps: false,
      underscored: true
    }
  );

  Parent.associate = (db) => {
    if (db.School) Parent.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.ParentStudent) Parent.hasMany(db.ParentStudent, { foreignKey: "parent_id" });
  };

  return Parent;
};
