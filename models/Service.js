const mongoose = require("mongoose");


// ==================================================
// REVIEW SCHEMA
// ==================================================

const reviewSchema =
  new mongoose.Schema(

    {

      user: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",
      },

      name: {

        type: String,
      },

      rating: {

        type: Number,

        required: true,
      },

      comment: {

        type: String,

        required: true,
      },

      createdAt: {

        type: Date,

        default: Date.now,
      },
    }
  );


// ==================================================
// SERVICE SCHEMA
// ==================================================

const ServiceSchema =
  new mongoose.Schema(

    {

      title: {

        type: String,

        required: true,
      },

      description: {

        type: String,

        required: true,
      },

      category: {

        type: String,

        required: true,
      },

      price: {

        type: Number,

        required: true,
      },

      image: {

        type: String,

        default: "",
      },

      user: {

        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",
      },


      // ==================================================
      // SERVICE STATUS
      // ==================================================


isActive: {

  type: Boolean,

  default: true,
},

status: {

  type: String,

  enum: [

    "Pending",

    "Approved",

    "Rejected",
  ],

  default: "Pending",
},

      // ==================================================
      // POPULARITY
      // ==================================================

      views: {

        type: Number,

        default: 0,
      },


      // ==================================================
      // REVIEWS
      // ==================================================

      reviews: [

        reviewSchema,
      ],


      // ==================================================
      // TOTAL REVIEWS
      // ==================================================

      numReviews: {

        type: Number,

        default: 0,
      },


      // ==================================================
      // AVERAGE RATING
      // ==================================================

      rating: {

        type: Number,

        default: 0,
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

  "Service",

  ServiceSchema
);