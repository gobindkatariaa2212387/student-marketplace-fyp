const mongoose = require("mongoose");

const complaintSchema =
  new mongoose.Schema(

    {

      // USER

      user: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

      },


      // SUBJECT

      subject: {

        type: String,

        required: true,

      },


      // MESSAGE

      message: {

        type: String,

        required: true,

      },


      // STATUS

      status: {

        type: String,

        default: "Pending",

      },

    },

    {

      timestamps: true,

    }

  );

module.exports = mongoose.model(

  "Complaint",

  complaintSchema

);