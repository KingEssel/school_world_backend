module.exports = (sequelize, DataTypes) => {
  const Staff = sequelize.define(
    "Staff",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.INTEGER, allowNull: false },
      user_id: { type: DataTypes.INTEGER, allowNull: true },

      staff_code: { type: DataTypes.STRING(30), allowNull: false },
      staff_type: {
        type: DataTypes.ENUM("teaching", "non_teaching"),
        allowNull: false,
        defaultValue: "teaching"
      },

      first_name: { type: DataTypes.STRING(80), allowNull: false },
      middle_name: { type: DataTypes.STRING(80), allowNull: true },
      surname: { type: DataTypes.STRING(80), allowNull: false },

      gender: { type: DataTypes.ENUM("male", "female", "other"), allowNull: true },
      date_of_birth: { type: DataTypes.DATEONLY, allowNull: true },

      phone_primary: { type: DataTypes.STRING(30), allowNull: true },
      phone_secondary: { type: DataTypes.STRING(30), allowNull: true },
      email: { type: DataTypes.STRING(150), allowNull: true },
      address: { type: DataTypes.TEXT, allowNull: true },

      ghana_card_no: { type: DataTypes.STRING(40), allowNull: true },
      ssnit_no: { type: DataTypes.STRING(40), allowNull: true },

      emergency_contact_name: { type: DataTypes.STRING(150), allowNull: true },
      emergency_contact_phone: { type: DataTypes.STRING(30), allowNull: true },
      emergency_contact_relation: { type: DataTypes.STRING(60), allowNull: true },

      profile_photo_url: { type: DataTypes.TEXT, allowNull: true },
      status: {
        type: DataTypes.ENUM("active", "inactive", "suspended", "terminated"),
        allowNull: false,
        defaultValue: "active"
      },

      created_at: { type: DataTypes.DATE, allowNull: true },
      updated_at: { type: DataTypes.DATE, allowNull: true },
      deleted_at: { type: DataTypes.DATE, allowNull: true }
    },
    {
      tableName: "staff",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      underscored: true
    }
  );

  Staff.associate = (db) => {
    if (db.School) Staff.belongsTo(db.School, { foreignKey: "school_id" });
    if (db.User) Staff.belongsTo(db.User, { foreignKey: "user_id" });

    if (db.StaffEmployment) Staff.hasMany(db.StaffEmployment, { foreignKey: "staff_id" });
    if (db.StaffQualification) Staff.hasMany(db.StaffQualification, { foreignKey: "staff_id" });
    if (db.StaffCertification) Staff.hasMany(db.StaffCertification, { foreignKey: "staff_id" });
    if (db.StaffDocument) Staff.hasMany(db.StaffDocument, { foreignKey: "staff_id" });
    if (db.StaffAttendance) Staff.hasMany(db.StaffAttendance, { foreignKey: "staff_id" });
    if (db.StaffLeaveRequest) Staff.hasMany(db.StaffLeaveRequest, { foreignKey: "staff_id" });
    if (db.StaffPerformanceReview) Staff.hasMany(db.StaffPerformanceReview, { foreignKey: "staff_id" });
    if (db.StaffDisciplinaryCase) Staff.hasMany(db.StaffDisciplinaryCase, { foreignKey: "staff_id" });

    if (db.TeacherClassAssignment) Staff.hasMany(db.TeacherClassAssignment, { foreignKey: "staff_id" });
    if (db.TeacherSubjectAssignment) Staff.hasMany(db.TeacherSubjectAssignment, { foreignKey: "staff_id" });

    if (db.PayrollItem) Staff.hasMany(db.PayrollItem, { foreignKey: "staff_id" });
  };

  return Staff;
};
