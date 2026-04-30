const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Settings = require("../models/Settings");
const Complaint = require("../models/Complaint");   // ✅ FIX
const Activity = require("../models/Activity");     // ✅ ADD

const adminMiddleware = require("../middleware/adminMiddleware");


// ================= SETTINGS =================

// GET SETTINGS
router.get("/settings", adminMiddleware, async (req, res) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  res.json(settings);
});

// UPDATE SETTINGS
router.put("/settings", adminMiddleware, async (req, res) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  settings.platformEnabled = req.body.platformEnabled;
  await settings.save();

  res.json({ message: "Settings updated", settings });
});


// ================= USERS =================

// GET ALL USERS
router.get("/users", adminMiddleware, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// DELETE USER
router.delete("/user/:id", adminMiddleware, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
});


// ================= COMPLAINTS =================

// GET ALL COMPLAINTS (ADMIN ONLY)
router.get("/complaints", adminMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "email")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: "Error fetching complaints" });
  }
});

// DELETE COMPLAINT
router.delete("/complaints/:id", adminMiddleware, async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting complaint" });
  }
});


// ================= ACTIVITY =================

// GET ALL ACTIVITY (ADMIN ONLY)
router.get("/activity", adminMiddleware, async (req, res) => {
  try {
    const activities = await Activity.find()
      .sort({ createdAt: -1 });

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: "Error fetching activity" });
  }
});


module.exports = router;