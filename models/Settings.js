const mongoose = require("mongoose");



// ==================================================
// SETTINGS SCHEMA
// ==================================================

const SettingSchema =
  new mongoose.Schema(

    {

      platformName: {

        type: String,

        default:
          "Student Marketplace",

      },



      contactEmail: {

        type: String,

        default:
          "admin@gmail.com",

      },



      maintenanceMode: {

        type: Boolean,

        default: false,

      },



      allowRegistration: {

        type: Boolean,

        default: true,

      },

    },

    {

      timestamps: true,

    }

  );



// ==================================================
// EXPORT MODEL
// ==================================================

module.exports = mongoose.model(

  "Setting",

  SettingSchema

);