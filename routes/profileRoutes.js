const express = require("express");

const router = express.Router();

const Profile = require("../models/profile");

const authMiddleware = require("../middleware/authMiddleware");


// ================= CREATE / UPDATE PROFILE =================

router.post("/", authMiddleware, async (req, res) => {

  try {

    const {
      bio,
      skills,
      expertise,
      phone,
      address,
      visibility,
    } = req.body;

    let profile = await Profile.findOne({
      user: req.user.userId,
    });

    if (profile) {

      profile.bio = bio;
      profile.skills = skills;
      profile.expertise = expertise;
      profile.phone = phone;
      profile.address = address;
      profile.visibility = visibility;

      await profile.save();

      return res.json(profile);

    }

    profile = await Profile.create({

      user: req.user.userId,

      bio,
      skills,
      expertise,
      phone,
      address,
      visibility,

    });

    res.json(profile);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }

});


// ================= GET PROFILE =================

router.get("/", authMiddleware, async (req, res) => {

  try {

    const profile = await Profile.findOne({
      user: req.user.userId,
    });

    res.json(profile);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });

  }

});

module.exports = router;