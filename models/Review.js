const mongoose =
  require("mongoose");


// ==================================================
// REVIEW SCHEMA
// ==================================================

const reviewSchema =
  new mongoose.Schema(

    {

      service: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Service",

        required: true,
      },


      user: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      rating: {

        type: Number,

        required: true,

        min: 1,

        max: 5,
      },


      comment: {

        type: String,

        required: true,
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
    "Review",
    reviewSchema
  );