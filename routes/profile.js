const express = require("express");

const router = express.Router();

const Profile =
  require("../models/profile");

const User =
  require("../models/User");

const authMiddleware =
  require("../middleware/authMiddleware");

const upload =
  require("../middleware/uploadMiddleware");


// ===================================================
// CREATE OR UPDATE PROFILE
// ===================================================

router.post(

  "/",

  authMiddleware,

  upload.single("profileImage"),

  async (req, res) => {

    try {

      const {
        bio,
        skills,
        expertise,
        phone,
        address,
        visibility,
      } = req.body;


      // ===================================================
      // FIND PROFILE
      // ===================================================

      let profile =
        await Profile.findOne({

          user:
            req.user.userId,

        });


      // ===================================================
      // UPDATE PROFILE
      // ===================================================

      if (profile) {

        profile.bio = bio;

        profile.skills = skills;

        profile.expertise =
          expertise;

        profile.phone = phone;

        profile.address =
          address;

        profile.visibility =
          visibility;


        // ===================================================
        // PROFILE IMAGE
        // ===================================================

        if (req.file) {

          profile.profileImage =
            `/uploads/${req.file.filename}`;
        }


        await profile.save();

        return res.status(200).json({

          success: true,

          message:
            "Profile updated successfully",

          profile,
        });
      }


      // ===================================================
      // CREATE PROFILE
      // ===================================================

      profile =
        await Profile.create({

          user:
            req.user.userId,

          bio,

          skills,

          expertise,

          phone,

          address,

          visibility,

          profileImage:

            req.file

              ? `/uploads/${req.file.filename}`

              : "",
        });


      return res.status(201).json({

        success: true,

        message:
          "Profile created successfully",

        profile,
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          "Server Error",
      });
    }
  }

);


// ===================================================
// GET PROFILE
// ===================================================

router.get(

  "/",

  authMiddleware,

  async (req, res) => {

    try {

      // ===================================================
      // FIND PROFILE
      // ===================================================

      const profile =
        await Profile.findOne({

          user:
            req.user.userId,

        });


      // ===================================================
      // FIND USER
      // ===================================================

      const user =
        await User.findById(

          req.user.userId

        ).select(

          "-password"
        );


      // ===================================================
      // PROFILE NOT FOUND
      // ===================================================

      if (!profile) {

        return res.status(404).json({

          success: false,

          message:
            "Profile not found",
        });
      }


      // ===================================================
      // SUCCESS RESPONSE
      // ===================================================

      return res.status(200).json({

        success: true,

        profile,

        user: {

          _id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,

          isApproved:
            user.isApproved,

          isBlocked:
            user.isBlocked,
        },
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          "Server Error",
      });
    }
  }

);


module.exports = router;