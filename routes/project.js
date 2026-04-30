const express = require("express");
const router = express.Router();
const Project = require("../models/Project");
const upload = require("../utils/upload");
const authMiddleware = require("../middleware/authMiddleware");


// ================= CREATE PROJECT =================
router.post("/create", authMiddleware, upload.single("projectImage"), async (req, res) => {
  try {
    const { title, description, technologies } = req.body;

    const project = new Project({
      user: req.user.userId,
      title,
      description,
      technologies: technologies ? technologies.split(",") : [],
      projectImage: req.file ? req.file.path : ""
    });

    await project.save();

    res.json({ message: "Project created", project });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= GET MY PROJECTS =================
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user.userId });

    res.json(projects);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= DELETE PROJECT =================
router.delete("/delete/:id", authMiddleware, async (req, res) => {
  try {
    await Project.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    res.json({ message: "Project deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= UPDATE PROJECT =================
router.put("/update/:id", authMiddleware, upload.single("projectImage"), async (req, res) => {
  try {
    const { title, description, technologies } = req.body;

    const updateData = {
      title,
      description,
      technologies: technologies ? technologies.split(",") : []
    };

    if (req.file) {
      updateData.projectImage = req.file.path;
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user.userId },
      updateData,
      { new: true }
    );

    res.json({ message: "Project updated", project });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;