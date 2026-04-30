const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
  title: String,
  description: String,
  price: Number,

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  status: {
    type: String,
    default: "pending" // pending → approved
  }

}, { timestamps: true });

module.exports = mongoose.model("Service", serviceSchema);