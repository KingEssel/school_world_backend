module.exports = (sequelize, DataTypes) => {
  const StaffPerformanceReview = sequelize.define(
    "StaffPerformanceReview",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      staff_id: { type: DataTypes.INTEGER, allowNull: false },

      review_period_start: { type: DataTypes.DATEONLY, allowNull: true },
      review_period_end: { type: DataTypes.DATEONLY, allowNull: true },
      rating: { type: DataTypes.DECIMAL(4, 2), allowNull: true },

      summary: { type: DataTypes.TEXT, allowNull: true },
      strengths: { type: DataTypes.TEXT, allowNull: true },
      improvements: { type: DataTypes.TEXT, allowNull: true },

      reviewer_id: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff_performance_reviews",
      timestamps: false,
      underscored: true
    }
  );

  StaffPerformanceReview.associate = (db) => {
    StaffPerformanceReview.belongsTo(db.School, { foreignKey: "school_id" });
    StaffPerformanceReview.belongsTo(db.Staff, { foreignKey: "staff_id" });
    StaffPerformanceReview.belongsTo(db.User, { foreignKey: "reviewer_id" });
  };

  return StaffPerformanceReview;
};
