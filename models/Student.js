module.exports = (sequelize, DataTypes) => {
  const Student = sequelize.define(
    "Student",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      student_code: { type: DataTypes.STRING(50), allowNull: true },
      student_id: { type: DataTypes.STRING(50), allowNull: true },
      first_name: { type: DataTypes.STRING(120), allowNull: true },
      middle_name: { type: DataTypes.STRING(120), allowNull: true },
      surname: { type: DataTypes.STRING(120), allowNull: true },
      full_name: { type: DataTypes.STRING(255), allowNull: true }
    },
    {
      tableName: "students",
      timestamps: false,
      underscored: true
    }
  );

  Student.associate = (db) => {
    if (db.School) Student.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.ParentStudent) Student.hasMany(db.ParentStudent, { foreignKey: "student_id" });
  };

  return Student;
};
