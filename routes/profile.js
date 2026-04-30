const express = require("express");
const router = express.Router();
const Profile = require("../models/Profile");
const upload = require("../utils/upload");
const authMiddleware = require("../middleware/authMiddleware");
const Activity = require("../models/Activity");


// ================= CREATE OR UPDATE PROFILE =================
router.post("/", authMiddleware, upload.single("profileImage"), async (req, res) => {
  try {
    const { name, bio, skills, isPublic } = req.body;

    const updateData = {
      name,
      bio,
      skills: skills ? skills.split(",") : [],
      isPublic: isPublic === "true"
    };

    if (req.file) {
      updateData.profileImage = req.file.path;
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user.userId },
      updateData,
      {
        new: true,
        upsert: true // 🔥 creates if not exists
      }
    );

    // Activity log
    await Activity.create({
      user: req.user.userId,
      action: "Profile created/updated"
    });

    res.json(profile);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});


// ================= GET MY PROFILE =================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(profile);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;