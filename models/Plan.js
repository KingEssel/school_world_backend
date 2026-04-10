module.exports = (sequelize, DataTypes) => {
  const Plan = sequelize.define(
    "Plan",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      price_cents: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      currency: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "USD"
      },
      interval: {
        type: DataTypes.ENUM("monthly", "yearly"),
        allowNull: false,
        defaultValue: "monthly"
      },
      features_json: {
        type: DataTypes.JSON,
        allowNull: true
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "active"
      }
    },
    {
      tableName: "plans"
    }
  );

  Plan.associate = (models) => {
    Plan.hasMany(models.Subscription, { foreignKey: "plan_id", as: "subscriptions" });
  };

  return Plan;
};
