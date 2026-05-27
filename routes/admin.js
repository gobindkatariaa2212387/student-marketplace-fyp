const express = require("express");

const router = express.Router();

const User =
  require("../models/User");

const Service =
  require("../models/Service");

const Complaint =
  require("../models/Complaint");

const Notification =
  require("../models/Notification");

const Booking =
  require("../models/Booking");


// ===================================================
// GET ALL USERS
// ===================================================

router.get(

  "/users",

  async (req, res) => {

    try {

      const users =
        await User.find().sort({

          createdAt: -1,
        });

      res.json({

        success: true,

        users,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          "Server Error",
      });
    }
  }
);


// ===================================================
// APPROVE USER
// ===================================================

router.put(

  "/users/approve/:id",

  async (req, res) => {

    try {

      const user =
        await User.findById(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({

          success: false,

          message:
            "User not found",
        });
      }


      // ===================================================
      // APPROVE USER
      // ===================================================

      user.isApproved =
        true;

      await user.save();


      // ===================================================
      // SEND NOTIFICATION
      // ===================================================

      await Notification.create({

        user:
          user._id,

        title:
          "Account Approved",

        message:
          "Your account has been approved by admin",

        type:
          "account",
      });


      // ===================================================
      // RESPONSE
      // ===================================================

      res.json({

        success: true,

        message:
          "User approved successfully",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// BLOCK / UNBLOCK USER
// ===================================================

router.put(

  "/users/block/:id",

  async (req, res) => {

    try {

      const user =
        await User.findById(
          req.params.id
        );

      if (!user) {

        return res.status(404).json({

          success: false,

          message:
            "User not found",
        });
      }

      user.isBlocked =
        !user.isBlocked;

      await user.save();


      // ===================================================
      // NOTIFICATION
      // ===================================================

      await Notification.create({

        user:
          user._id,

        title:

          user.isBlocked

            ? "Account Blocked"

            : "Account Unblocked",

        message:

          user.isBlocked

            ? "Your account has been blocked by admin"

            : "Your account has been unblocked by admin",

        type:
          "account",
      });


      res.json({

        success: true,

        message:

          user.isBlocked

            ? "User Blocked"

            : "User Unblocked",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// DELETE USER
// ===================================================

router.delete(

  "/users/:id",

  async (req, res) => {

    try {

      await User.findByIdAndDelete(
        req.params.id
      );

      res.json({

        success: true,

        message:
          "User Deleted",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// GET ALL SERVICES
// ===================================================

router.get(

  "/services",

  async (req, res) => {

    try {

      const services =
        await Service.find()

          .populate(
            "user",
            "name email"
          )

          .sort({
            createdAt: -1,
          });

      res.json({

        success: true,

        services,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// APPROVE SERVICE
// ===================================================

router.put(

  "/services/approve/:id",

  async (req, res) => {

    try {

      const service =
        await Service.findById(
          req.params.id
        );

      if (!service) {

        return res.status(404).json({

          success: false,

          message:
            "Service not found",
        });
      }


      // ===================================================
      // UPDATE STATUS
      // ===================================================

      service.status =
        "Approved";

      service.isActive =
        true;

      await service.save();


      // ===================================================
      // OWNER NOTIFICATION
      // ===================================================

      if (service.user) {

        await Notification.create({

          user:
            service.user,

          title:
            "Service Approved",

          message:
            `${service.title} has been approved by admin`,

          type:
            "service",
        });
      }


      // ===================================================
      // RESPONSE
      // ===================================================

      res.json({

        success: true,

        message:
          "Service Approved Successfully",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// REJECT SERVICE
// ===================================================

router.put(

  "/services/reject/:id",

  async (req, res) => {

    try {

      const service =
        await Service.findById(
          req.params.id
        );

      if (!service) {

        return res.status(404).json({

          success: false,

          message:
            "Service not found",
        });
      }


      // ===================================================
      // UPDATE STATUS
      // ===================================================

      service.status =
        "Rejected";

      service.isActive =
        false;

      await service.save();


      // ===================================================
      // OWNER NOTIFICATION
      // ===================================================

      if (service.user) {

        await Notification.create({

          user:
            service.user,

          title:
            "Service Rejected",

          message:
            `${service.title} has been rejected by admin`,

          type:
            "service",
        });
      }


      // ===================================================
      // RESPONSE
      // ===================================================

      res.json({

        success: true,

        message:
          "Service Rejected Successfully",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// ADMIN BOOKINGS
// ===================================================

router.get(

  "/bookings",

  async (req, res) => {

    try {

      const bookings =
        await Booking.find()

          .populate(
            "buyer",
            "name email"
          )

          .populate(
            "provider",
            "name email"
          )

          .populate(
            "service",
            "title price"
          )

          .sort({
            createdAt: -1,
          });

      res.json({

        success: true,

        bookings,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// ANALYTICS
// ===================================================

router.get(

  "/analytics",

  async (req, res) => {

    try {

      const totalUsers =
        await User.countDocuments();

      const blockedUsers =
        await User.countDocuments({

          isBlocked: true,
        });

      const totalServices =
        await Service.countDocuments();

      const approvedServices =
        await Service.countDocuments({

          status: "Approved",
        });

      const pendingServices =
        await Service.countDocuments({

          status: "Pending",
        });

      const rejectedServices =
        await Service.countDocuments({

          status: "Rejected",
        });

      const totalComplaints =
        await Complaint.countDocuments();

      const totalNotifications =
        await Notification.countDocuments();

      const totalBookings =
        await Booking.countDocuments();

      res.json({

        success: true,

        analytics: {

          totalUsers,

          blockedUsers,

          totalServices,

          approvedServices,

          pendingServices,

          rejectedServices,

          totalComplaints,

          totalNotifications,

          totalBookings,
        },
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          error.message,
      });
    }
  }
);


// ===================================================
// EXPORT
// ===================================================

module.exports = router;