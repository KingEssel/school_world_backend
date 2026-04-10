module.exports = (sequelize, DataTypes) => {
  const Subscription = sequelize.define(
    "Subscription",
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
      plan_id: {
        type: DataTypes.UUID,
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM("trial", "active", "past_due", "canceled", "expired"),
        allowNull: false,
        defaultValue: "trial"
      },
      starts_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      ends_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      canceled_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    },
    {
      tableName: "subscriptions"
    }
  );

  Subscription.associate = (models) => {
    Subscription.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
    Subscription.belongsTo(models.Plan, { foreignKey: "plan_id", as: "plan" });
    Subscription.hasMany(models.Invoice, { foreignKey: "subscription_id", as: "invoices" });
  };

  return Subscription;
};
