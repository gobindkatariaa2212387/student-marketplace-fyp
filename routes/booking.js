const express = require("express");

const router = express.Router();

const Booking =
  require("../models/Booking");

const Service =
  require("../models/Service");

const User =
  require("../models/User");

const Notification =
  require("../models/Notification");

const authMiddleware =
  require("../middleware/authMiddleware");


// ==================================================
// CREATE BOOKING
// ==================================================

router.post(

  "/:serviceId",

  authMiddleware,

  async (req, res) => {

    try {

      const {
        message,
      } = req.body;


      // ==================================================
      // FIND SERVICE
      // ==================================================

      const service =
        await Service.findById(
          req.params.serviceId
        );

      if (!service) {

        return res.status(404).json({

          success: false,

          message:
            "Service not found",
        });
      }


      if (!service.user) {

        return res.status(400).json({

          success: false,

          message:
            "This service has no provider assigned",
        });
      }


      // ==================================================
      // CREATE BOOKING
      // ==================================================

      const booking =
        await Booking.create({

          service:
            service._id,

          buyer:
            req.user.userId,

          provider:
            service.user,

          message,

          price:
            service.price,
        });


      // ==================================================
      // PROVIDER NOTIFICATION
      // ==================================================

      await Notification.create({

        user:
          service.user,

        title:
          "New Booking Request",

        message:
          `${service.title} has received a booking request`,

        type:
          "booking",
      });


      // ==================================================
      // ADMIN NOTIFICATION
      // ==================================================

      const admin =
        await User.findOne({

          role: "admin",
        });

      if (admin) {

        await Notification.create({

          user:
            admin._id,

          title:
            "New Booking",

          message:
            `${service.title} received a new booking`,

          type:
            "booking",
        });
      }


      // ==================================================
      // RESPONSE
      // ==================================================

      res.status(201).json({

        success: true,

        message:
          "Booking Created Successfully",

        booking,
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


// ==================================================
// GET MY BOOKINGS
// ==================================================

router.get(

  "/my",

  authMiddleware,

  async (req, res) => {

    try {

      const bookings =
        await Booking.find({

          buyer:
            req.user.userId,
        })

        .populate(
          "service"
        )

        .populate(
          "provider",
          "name email"
        )

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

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


// ==================================================
// PROVIDER BOOKINGS
// ==================================================

router.get(

  "/provider",

  authMiddleware,

  async (req, res) => {

    try {

      const bookings =
        await Booking.find({

          provider:
            req.user.userId,
        })

        .populate(
          "service"
        )

        .populate(
          "buyer",
          "name email"
        )

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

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


// ==================================================
// UPDATE BOOKING STATUS
// ==================================================

router.put(

  "/status/:id",

  authMiddleware,

  async (req, res) => {

    try {

      const booking =
        await Booking.findById(
          req.params.id
        );

      if (!booking) {

        return res.status(404).json({

          success: false,

          message:
            "Booking not found",
        });
      }


      booking.status =
        req.body.status;

      await booking.save();


      // ==================================================
      // BUYER NOTIFICATION
      // ==================================================

      await Notification.create({

        user:
          booking.buyer,

        title:
          "Booking Updated",

        message:
          `Your booking status changed to ${booking.status}`,

        type:
          "booking",
      });


      res.status(200).json({

        success: true,

        message:
          "Booking Status Updated",

        booking,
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


// ==================================================
// UPDATE PAYMENT STATUS
// ==================================================

router.put(

  "/payment/:id",

  authMiddleware,

  async (req, res) => {

    try {

      const booking =
        await Booking.findById(
          req.params.id
        );

      if (!booking) {

        return res.status(404).json({

          success: false,

          message:
            "Booking not found",
        });
      }


      booking.paymentStatus =
        "Paid";

      await booking.save();


      // ==================================================
      // BUYER NOTIFICATION
      // ==================================================

      await Notification.create({

        user:
          booking.buyer,

        title:
          "Payment Updated",

        message:
          "Your booking payment has been marked as paid",

        type:
          "payment",
      });


      res.status(200).json({

        success: true,

        message:
          "Payment Updated Successfully",

        booking,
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


// ==================================================
// EXPORT ROUTER
// ==================================================

module.exports = router;