const express = require("express");

const router = express.Router();

const jwt = require("jsonwebtoken");

const crypto = require("crypto");

const User = require("../models/User");

const sendEmail =
  require("../utils/sendEmail");


// ==================================================
// GENERATE JWT TOKEN
// ==================================================

const generateToken = (id) => {

  return jwt.sign(

    { userId: id },

    process.env.JWT_SECRET,

    {
      expiresIn: "7d",
    }
  );
};


// ==================================================
// REGISTER USER
// ==================================================

router.post(

  "/register",

  async (req, res) => {

    try {

      const {
        name,
        email,
        password,
      } = req.body;


      // ==================================================
      // CHECK EXISTING USER
      // ==================================================

      const userExists =
        await User.findOne({
          email,
        });

      if (userExists) {

        return res.status(400).json({

          success: false,

          message:
            "User already exists",
        });
      }


      // ==================================================
      // ADMIN EMAIL
      // ==================================================

      const adminEmail =
        "goutamkataria500@gmail.com";


      // ==================================================
      // CREATE USER
      // ==================================================

      const newUser =
        await User.create({

          name,

          email,

          password,

          role:
            email === adminEmail
              ? "admin"
              : "student",

          isApproved:
            email === adminEmail
              ? true
              : false,

          isBlocked: false,

          isVerified: false,
        });


      // ==================================================
      // SEND EMAIL TO ADMIN ONLY
      // ==================================================

      if (email !== adminEmail) {

        const message = `

New Student Registration Request

Name: ${name}

Email: ${email}

Please login to admin dashboard and approve this account.

`;

        await sendEmail({

          email:
            adminEmail,

          subject:
            "New Student Registration",

          message,
        });
      }


      // ==================================================
      // RESPONSE
      // ==================================================

      return res.status(201).json({

        success: true,

        message:

          email === adminEmail

            ? "Admin account created successfully"

            : "Registration submitted. Waiting for admin approval.",

        user: {

          _id:
            newUser._id,

          name:
            newUser.name,

          email:
            newUser.email,

          role:
            newUser.role,

          isApproved:
            newUser.isApproved,
        },
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }

);


// ==================================================
// LOGIN USER
// ==================================================

router.post(

  "/login",

  async (req, res) => {

    try {

      const {
        email,
        password,
      } = req.body;


      const user =
        await User.findOne({
          email,
        });

      if (!user) {

        return res.status(400).json({

          success: false,

          message:
            "Invalid email or password",
        });
      }


      if (user.isBlocked) {

        return res.status(403).json({

          success: false,

          message:
            "Your account has been blocked by admin",
        });
      }


      if (!user.isApproved) {

        return res.status(401).json({

          success: false,

          message:
            "Waiting for admin approval",
        });
      }


      const isMatch =
        await user.matchPassword(
          password
        );

      if (!isMatch) {

        return res.status(400).json({

          success: false,

          message:
            "Invalid email or password",
        });
      }


      const token =
        generateToken(user._id);


      return res.status(200).json({

        success: true,

        message:
          "Login successful",

        token,

        user: {

          _id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,
        },
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }

);


// ==================================================
// FORGOT PASSWORD
// ==================================================

router.post(

  "/forgot-password",

  async (req, res) => {

    try {

      const user =
        await User.findOne({

          email:
            req.body.email,
        });

      if (!user) {

        return res.status(404).json({

          success: false,

          message:
            "User not found",
        });
      }


      const resetToken =
        user.getResetPasswordToken();

      await user.save({

        validateBeforeSave: false,
      });


      const resetUrl =
        `http://localhost:3000/reset-password/${resetToken}`;


      const message = `

Reset your password using this link:

${resetUrl}

`;


      await sendEmail({

        email:
          user.email,

        subject:
          "Password Reset",

        message,
      });


      return res.status(200).json({

        success: true,

        message:
          "Password reset email sent",
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }

);


// ==================================================
// RESET PASSWORD
// ==================================================

router.put(

  "/reset-password/:token",

  async (req, res) => {

    try {

      const resetPasswordToken =

        crypto
          .createHash("sha256")
          .update(req.params.token)
          .digest("hex");


      const user =
        await User.findOne({

          resetPasswordToken,

          resetPasswordExpire: {
            $gt: Date.now(),
          },
        });


      if (!user) {

        return res.status(400).json({

          success: false,

          message:
            "Invalid or expired token",
        });
      }


      user.password =
        req.body.password;

      user.resetPasswordToken =
        undefined;

      user.resetPasswordExpire =
        undefined;

      await user.save();


      return res.status(200).json({

        success: true,

        message:
          "Password reset successful",
      });

    } catch (error) {

      console.log(error);

      return res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }

);


// ==================================================
// EXPORT
// ==================================================

module.exports = router;