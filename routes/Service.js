const express = require("express");
const router = express.Router();

const Service = require("../models/Service");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");


// 👤 USER: Create service
router.post("/", authMiddleware, async (req, res) => {
  try {
    const service = await Service.create({
      ...req.body,
      user: req.user.userId
    });

    res.json(service);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 👤 USER: Get own services
router.get("/my", authMiddleware, async (req, res) => {
  const services = await Service.find({ user: req.user.userId });
  res.json(services);
});


// 👨‍💼 ADMIN: Get all services
router.get("/", adminMiddleware, async (req, res) => {
  const services = await Service.find()
    .populate("user", "email")
    .sort({ createdAt: -1 });

  res.json(services);
});


// 👨‍💼 ADMIN: Approve service
router.put("/:id/approve", adminMiddleware, async (req, res) => {
  await Service.findByIdAndUpdate(req.params.id, {
    status: "approved"
  });

  res.json({ message: "Service approved" });
});


// 👨‍💼 ADMIN: Delete service
router.delete("/:id", adminMiddleware, async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: "Service deleted" });
});

module.exports = router;    