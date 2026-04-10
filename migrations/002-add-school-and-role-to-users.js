"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "school_id", {
      type: Sequelize.UUID,
      allowNull: true
    });

    await queryInterface.addColumn("users", "role_id", {
      type: Sequelize.UUID,
      allowNull: true
    });

    await queryInterface.addIndex("users", ["school_id"]);
    await queryInterface.addIndex("users", ["role_id"]);
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("users", ["role_id"]);
    await queryInterface.removeIndex("users", ["school_id"]);
    await queryInterface.removeColumn("users", "role_id");
    await queryInterface.removeColumn("users", "school_id");
  }
};
