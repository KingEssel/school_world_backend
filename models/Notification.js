module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define(
    "Notification",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      school_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false
      },
      body: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      data_json: {
        type: DataTypes.JSON,
        allowNull: true
      },
      read_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    },
    {
      tableName: "notifications"
    }
  );

  Notification.associate = (models) => {
    Notification.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
    Notification.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
  };

  return Notification;
};
