const mongoose = require("mongoose");


// ==================================================
// PROFILE SCHEMA
// ==================================================

const profileSchema =
  new mongoose.Schema(

    {

      // ==================================================
      // USER REFERENCE
      // ==================================================

      user: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      // ==================================================
      // PROFILE INFO
      // ==================================================

      bio: {

        type: String,

        default: "",
      },

      skills: {

        type: String,

        default: "",
      },

      expertise: {

        type: String,

        default: "",
      },

      phone: {

        type: String,

        default: "",
      },

      address: {

        type: String,

        default: "",
      },


      // ==================================================
      // PROFILE VISIBILITY
      // ==================================================

      visibility: {

        type: String,

        enum: [
          "public",
          "private",
        ],

        default: "public",
      },


      // ==================================================
      // PROFILE IMAGE
      // ==================================================

      profileImage: {

        type: String,

        default: "",
      },

    },

    {

      timestamps: true,
    }
  );


// ==================================================
// EXPORT MODEL
// ==================================================

module.exports =
  mongoose.model(
    "Profile",
    profileSchema
  );