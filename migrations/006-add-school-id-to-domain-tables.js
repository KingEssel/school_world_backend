"use strict";

const DOMAIN_TABLES = ["students", "teachers", "classes", "staff", "fees", "inventory"];

module.exports = {
  async up(queryInterface, Sequelize) {
    for (const tableName of DOMAIN_TABLES) {
      try {
        const tableDefinition = await queryInterface.describeTable(tableName);

        if (!tableDefinition.school_id) {
          await queryInterface.addColumn(tableName, "school_id", {
            type: Sequelize.UUID,
            allowNull: true
          });
          await queryInterface.addIndex(tableName, ["school_id"]);
        }
      } catch (error) {
        if (error.name !== "SequelizeDatabaseError") {
          throw error;
        }
      }
    }
  },

  async down(queryInterface) {
    for (const tableName of DOMAIN_TABLES) {
      try {
        const tableDefinition = await queryInterface.describeTable(tableName);
        if (tableDefinition.school_id) {
          await queryInterface.removeIndex(tableName, ["school_id"]);
          await queryInterface.removeColumn(tableName, "school_id");
        }
      } catch (error) {
        if (error.name !== "SequelizeDatabaseError") {
          throw error;
        }
      }
    }
  }
};
