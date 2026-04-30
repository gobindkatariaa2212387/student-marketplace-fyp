const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// USER submit
router.post("/", authMiddleware, async (req, res) => {
  const complaint = await Complaint.create({
    user: req.user.userId,
    message: req.body.message
  });

  res.json(complaint);
});

// ADMIN view
router.get("/", adminMiddleware, async (req, res) => {
  const complaints = await Complaint.find().populate("user", "email");
  res.json(complaints);
});

module.exports = router;