const mongoose = require("mongoose");


// ==================================================
// BOOKING SCHEMA
// ==================================================

const BookingSchema =
  new mongoose.Schema(

    {

      // ==================================================
      // SERVICE
      // ==================================================

      service: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Service",

        required: true,
      },


      // ==================================================
      // BUYER
      // ==================================================

      buyer: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      // ==================================================
      // PROVIDER
      // ==================================================

      provider: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,
      },


      // ==================================================
      // BOOKING MESSAGE
      // ==================================================

      message: {

        type: String,

        default: "",
      },


      // ==================================================
      // PRICE
      // ==================================================

      price: {

        type: Number,

        required: true,
      },


      // ==================================================
      // BOOKING STATUS
      // ==================================================

      status: {

        type: String,

        enum: [

          "Pending",

          "Accepted",

          "Rejected",

          "Completed",
        ],

        default: "Pending",
      },


      // ==================================================
      // PAYMENT STATUS
      // ==================================================

      paymentStatus: {

        type: String,

        enum: [

          "Pending",

          "Paid",
        ],

        default: "Pending",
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

  "Booking",

  BookingSchema
);