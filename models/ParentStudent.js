module.exports = (sequelize, DataTypes) => {
  const ParentStudent = sequelize.define(
    "ParentStudent",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      parent_id: { type: DataTypes.INTEGER, allowNull: false },
      student_id: { type: DataTypes.INTEGER, allowNull: false }
    },
    {
      tableName: "parent_students",
      timestamps: false,
      underscored: true
    }
  );

  ParentStudent.associate = (db) => {
    if (db.School) ParentStudent.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.Parent) ParentStudent.belongsTo(db.Parent, { foreignKey: "parent_id" });
    if (db.Student) ParentStudent.belongsTo(db.Student, { foreignKey: "student_id" });
  };

  return ParentStudent;
};
