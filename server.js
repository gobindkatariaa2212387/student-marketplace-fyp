const express = require("express");

const mongoose = require("mongoose");

require("dotenv").config();

const cors = require("cors");

const path = require("path");

const app = express();


// ===================================================
// MIDDLEWARES
// ===================================================

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);


// ===================================================
// STATIC UPLOADS FOLDER
// ===================================================

app.use(
  "/uploads",

  express.static(
    path.join(__dirname, "uploads")
  )
);


// ===================================================
// ROUTES IMPORTS
// ===================================================

const authRoutes =
  require("./routes/auth");

const profileRoutes =
  require("./routes/profile");

const projectRoutes =
  require("./routes/project");

const complaintRoutes =
  require("./routes/complaint");

const adminRoutes =
  require("./routes/admin");

const serviceRoutes =
  require("./routes/Service");

const settingsRoutes =
  require("./routes/Settings");

const notificationRoutes =
  require("./routes/notification");

const bookingRoutes =
  require("./routes/booking");

const reviewRoutes =
  require("./routes/review");


// ===================================================
// API ROUTES
// ===================================================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/profile",
  profileRoutes
);

app.use(
  "/api/project",
  projectRoutes
);

app.use(
  "/api/complaints",
  complaintRoutes
);

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/services",
  serviceRoutes
);

app.use(
  "/api/settings",
  settingsRoutes
);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use(
  "/api/bookings",
  bookingRoutes
);

app.use(
  "/api/reviews",
  reviewRoutes
);


// ===================================================
// AUTH MIDDLEWARE
// ===================================================

const authMiddleware =
  require("./middleware/authMiddleware");


// ===================================================
// TEST ROUTE
// ===================================================

app.get("/", (req, res) => {

  res.send(
    "Server is running successfully 🚀"
  );

});


// ===================================================
// TEST IMAGE ROUTE
// ===================================================

app.get(
  "/test-image",

  (req, res) => {

    res.send(
      "Uploads working successfully 🚀"
    );

  }
);


// ===================================================
// PROTECTED ROUTE
// ===================================================

app.get(

  "/protected",

  authMiddleware,

  (req, res) => {

    res.json({

      success: true,

      message:
        "You are authorized",

      user: req.user,
    });

  }

);


// ===================================================
// MONGODB CONNECTION
// ===================================================

mongoose.connect(
  process.env.MONGO_URI
)

.then(() => {

  console.log(
    "MongoDB Connected ✅"
  );

})

.catch((err) => {

  console.log(
    "MongoDB Error ❌"
  );

  console.log(err);

});


// ===================================================
// 404 ROUTE
// ===================================================

app.use((req, res) => {

  res.status(404).json({

    success: false,

    message:
      "Route Not Found",
  });

});


// ===================================================
// GLOBAL ERROR HANDLER
// ===================================================

app.use((err, req, res, next) => {

  console.error(
    "GLOBAL ERROR:"
  );

  console.error(err);

  return res.status(500).json({

    success: false,

    message:

      err.message ||

      "Server Error",
  });

});


// ===================================================
// START SERVER
// ===================================================

const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(

    `Server running on port ${PORT} 🚀`

  );

});