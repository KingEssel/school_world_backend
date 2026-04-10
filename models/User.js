module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      full_name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      password_hash: {
        type: DataTypes.STRING,
        allowNull: false
      },
      role: {
        type: DataTypes.STRING,
        allowNull: true
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: true
      },
      role_id: {
        type: DataTypes.UUID,
        allowNull: true
      }
    },
    {
      tableName: "users"
    }
  );

  User.associate = (models) => {
    User.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
    User.belongsTo(models.Role, { foreignKey: "role_id", as: "rbacRole" });
    User.belongsToMany(models.School, {
      through: models.UserSchool,
      foreignKey: "user_id",
      otherKey: "school_id",
      as: "allowedSchools"
    });
    User.hasMany(models.Notification, { foreignKey: "user_id", as: "notifications" });
  };

  return User;
};
