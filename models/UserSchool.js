module.exports = (sequelize, DataTypes) => {
  const UserSchool = sequelize.define(
    "UserSchool",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false
      }
    },
    {
      tableName: "user_schools"
    }
  );

  UserSchool.associate = (models) => {
    UserSchool.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
    UserSchool.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
  };

  return UserSchool;
};
