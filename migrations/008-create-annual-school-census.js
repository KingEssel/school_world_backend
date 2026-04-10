"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("annual_school_census", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      school_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "schools",
          key: "id"
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE"
      },
      academic_year_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "academic_years",
          key: "id"
        },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE"
      },
      status: {
        type: Sequelize.ENUM("draft", "submitted"),
        allowNull: false,
        defaultValue: "draft"
      },
      submitted_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      total_students: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      male_students: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      female_students: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      total_staff: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      total_teaching_staff: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      total_non_teaching_staff: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      school_profile: {
        type: Sequelize.JSON,
        allowNull: true
      },
      student_statistics: {
        type: Sequelize.JSON,
        allowNull: true
      },
      staff_statistics: {
        type: Sequelize.JSON,
        allowNull: true
      },
      infrastructure: {
        type: Sequelize.JSON,
        allowNull: true
      },
      facilities: {
        type: Sequelize.JSON,
        allowNull: true
      },
      special_programs: {
        type: Sequelize.JSON,
        allowNull: true
      },
      financial_data: {
        type: Sequelize.JSON,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addConstraint("annual_school_census", {
      type: "unique",
      fields: ["school_id", "academic_year_id"],
      name: "uniq_school_year"
    });

    await queryInterface.addIndex("annual_school_census", ["school_id"], {
      name: "idx_school"
    });
    await queryInterface.addIndex("annual_school_census", ["academic_year_id"], {
      name: "idx_year"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("annual_school_census");
  }
};
