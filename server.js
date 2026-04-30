const express = require("express");
const mongoose = require("mongoose");

const app = express();

const cors = require("cors");
app.use(cors());

// ✅ Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// ✅ Routes
const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");
const projectRoutes = require("./routes/project");
const complaintRoutes = require("./routes/complaint");
const adminRoutes = require("./routes/admin");
const serviceRoutes = require("./routes/service");

app.use("/api/services", serviceRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", complaintRoutes);

app.use("/api/project", projectRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);



// ✅ Auth middleware (for protected routes)
const authMiddleware = require("./middleware/authMiddleware");

// ✅ Test route
app.get("/", (req, res) => {
  res.send("Server is running");
});

// ✅ Protected route
app.get("/protected", authMiddleware, (req, res) => {
  res.json({ message: "You are authorized", user: req.user });
});

// ✅ MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/fypDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ✅ Start server (ALWAYS LAST)
app.listen(5000, () => {
  console.log("Server running on port 5000");
});