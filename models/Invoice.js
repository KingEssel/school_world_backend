module.exports = (sequelize, DataTypes) => {
  const Invoice = sequelize.define(
    "Invoice",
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
      subscription_id: {
        type: DataTypes.UUID,
        allowNull: true
      },
      amount_cents: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      currency: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "USD"
      },
      status: {
        type: DataTypes.ENUM("draft", "issued", "paid", "void"),
        allowNull: false,
        defaultValue: "issued"
      },
      due_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      paid_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      metadata_json: {
        type: DataTypes.JSON,
        allowNull: true
      }
    },
    {
      tableName: "invoices"
    }
  );

  Invoice.associate = (models) => {
    Invoice.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
    Invoice.belongsTo(models.Subscription, { foreignKey: "subscription_id", as: "subscription" });
    Invoice.hasMany(models.Payment, { foreignKey: "invoice_id", as: "payments" });
  };

  return Invoice;
};
