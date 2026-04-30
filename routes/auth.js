const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");


// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      isVerified: true
    });

    await user.save();
    try {
  await Activity.create({
    user: user._id,
    action: "User registered"
  });
} catch (err) {
  console.log("Activity error:", err.message);
}
    const Activity = require("../models/Activity");

await Activity.create({
  user: user._id,
  action: "User registered"
});
    const token = jwt.sign(
      { email: user.email },
      "secretkey123",
      { expiresIn: "1d" }
    );

    const verifyUrl = `http://localhost:5000/api/auth/verify/${token}`;
await sendEmail(user.email, "Email Verification", verifyUrl);

    res.json({
      message: "Registration successful."
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= VERIFY EMAIL =================
router.get("/verify/:token", async (req, res) => {
  try {
    const decoded = jwt.verify(req.params.token, "secretkey123");

    await User.updateOne(
      { email: decoded.email },
      { isVerified: true }
    );

    res.send("Email verified successfully");

  } catch (err) {
    res.send("Invalid or expired token");
  }
});

// ================= LOGIN =================
const Activity = require("../models/Activity");

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔍 find user first
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: "Please verify your email first" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // 🔐 generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role, email: user.email },
      "secretkey123",
      { expiresIn: "1h" }
    );

    // 🔥 LOG ACTIVITY (AFTER user exists)
    try {
      await Activity.create({
        user: user._id,
        action: "User logged in"
      });
    } catch (err) {
      console.log("Activity log error:", err.message);
    }

    res.json({
      message: "Login successful",
      token: token,
      userId: user._id
    });

  } catch (err) {
    console.log("LOGIN ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ================= FORGOT PASSWORD =================
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const token = jwt.sign(
      { userId: user._id },
      "secretkey123",
      { expiresIn: "1h" }
    );

    const resetUrl = `http://localhost:3000/reset-password/${token}`;

    console.log("Reset Link:", resetUrl);

    await sendEmail(email, "Reset Your Password", resetUrl);

    res.json({ message: "Password reset email sent" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= RESET PASSWORD =================
router.post("/reset-password/:token", async (req, res) => {
  console.log("RESET ROUTE HIT");
  try {
    const token = req.params.token;

    if (!token || !req.body.password) {
      return res.status(400).json({ message: "Missing token or password" });
    }

    const decoded = jwt.verify(token, "secretkey123");

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    await User.findByIdAndUpdate(decoded.userId, {
      password: hashedPassword
    });

    res.json({ message: "Password reset successful" });

  } catch (err) {
    console.log("JWT ERROR:", err.message);
    res.status(400).json({ message: "Invalid or expired token" });
  }
});
module.exports = router;