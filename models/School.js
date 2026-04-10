module.exports = (sequelize, DataTypes) => {
  const School = sequelize.define(
    "School",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      logo_url: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      headteacher_signature_url: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "active"
      }
    },
    {
      tableName: "schools"
    }
  );

  School.associate = (models) => {
    School.hasMany(models.User, { foreignKey: "school_id", as: "users" });
    School.hasMany(models.Subscription, { foreignKey: "school_id", as: "subscriptions" });
    School.hasMany(models.Notification, { foreignKey: "school_id", as: "notifications" });
  };

  return School;
};
