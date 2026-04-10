module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define(
    "Payment",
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
      invoice_id: {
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
      method: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "manual"
      },
      status: {
        type: DataTypes.ENUM("pending", "paid", "failed", "refunded"),
        allowNull: false,
        defaultValue: "paid"
      },
      paid_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      reference: {
        type: DataTypes.STRING,
        allowNull: true
      },
      metadata_json: {
        type: DataTypes.JSON,
        allowNull: true
      }
    },
    {
      tableName: "payments"
    }
  );

  Payment.associate = (models) => {
    Payment.belongsTo(models.School, { foreignKey: "school_id", as: "school" });
    Payment.belongsTo(models.Invoice, { foreignKey: "invoice_id", as: "invoice" });
  };

  return Payment;
};
