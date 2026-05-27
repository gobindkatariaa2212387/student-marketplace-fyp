const express = require("express");
const router = express.Router();

const crypto = require("crypto");

const User = require("../models/User");

const sendEmail = require("../utils/sendEmail");



// ======================================
// REGISTER USER
// ======================================

router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    // CHECK USER EXISTS
    const userExists = await User.findOne({ email });

    if (userExists) {

      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // CREATE USER
    const user = await User.create({
      name,
      email,
      password,
    });

    res.status(201).json({
      success: true,
      message: "Registration Successful",
      user,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});



// ======================================
// LOGIN USER
// ======================================

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    // FIND USER
    const user = await User.findOne({ email });

    if (!user) {

      return res.status(401).json({
        success: false,
        message: "Invalid Email",
      });
    }

    // CHECK PASSWORD
    const isMatch =
      await user.matchPassword(password);

    if (!isMatch) {

      return res.status(401).json({
        success: false,
        message: "Invalid Password",
      });
    }

    res.status(200).json({
      success: true,
      message: "Login Successful",
      user,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});



// ======================================
// FORGOT PASSWORD
// ======================================

router.post(
  "/forgotpassword",
  async (req, res) => {

    try {

      // FIND USER
      const user = await User.findOne({
        email: req.body.email,
      });

      if (!user) {

        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // GENERATE RESET TOKEN
      const resetToken =
        user.getResetPasswordToken();

      await user.save();

      // RESET URL
      const resetUrl =
        `http://localhost:3000/resetpassword/${resetToken}`;

      // EMAIL MESSAGE
      const message = `
You requested a password reset.

Click the link below to reset password:

${resetUrl}

If you did not request this email, please ignore it.
`;

      // SEND EMAIL
      await sendEmail({
        email: user.email,
        subject: "Password Reset",
        message,
      });

      res.status(200).json({
        success: true,
        message: "Reset Email Sent",
      });

    } catch (error) {

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);



// ======================================
// RESET PASSWORD
// ======================================

router.put(
  "/resetpassword/:token",
  async (req, res) => {

    try {

      // HASH TOKEN
      const resetPasswordToken =
        crypto
          .createHash("sha256")
          .update(req.params.token)
          .digest("hex");

      // FIND USER
      const user = await User.findOne({

        resetPasswordToken,

        resetPasswordExpire: {
          $gt: Date.now(),
        },
      });

      // TOKEN INVALID
      if (!user) {

        return res.status(400).json({
          success: false,
          message: "Invalid or Expired Token",
        });
      }

      // UPDATE PASSWORD
      user.password = req.body.password;

      // CLEAR TOKEN
      user.resetPasswordToken = undefined;

      user.resetPasswordExpire = undefined;

      await user.save();

      res.status(200).json({
        success: true,
        message: "Password Reset Successful",
      });

    } catch (error) {

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);



// ======================================
// EXPORT ROUTER
// ======================================

module.exports = router;