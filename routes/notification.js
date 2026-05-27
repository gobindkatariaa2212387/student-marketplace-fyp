const express = require("express");

const router = express.Router();

const Notification =
  require("../models/Notification");

const authMiddleware =
  require("../middleware/authMiddleware");


// ==================================================
// CREATE NOTIFICATION
// ==================================================

router.post(
  "/",
  authMiddleware,

  async (req, res) => {

    try {

      const notification =
        await Notification.create({

          user:
            req.user.userId,

          title:
            req.body.title,

          message:
            req.body.message,

          type:
            req.body.type,
        });

      return res.status(201).json({

        success: true,

        message:
          "Notification Created",

        notification,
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
// GET USER NOTIFICATIONS
// ==================================================

router.get(
  "/",
  authMiddleware,

  async (req, res) => {

    try {

      const notifications =
        await Notification.find({

          user:
            req.user.userId,
        })

        .sort({
          createdAt: -1,
        });

      return res.status(200).json({

        success: true,

        notifications,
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
// MARK AS READ
// ==================================================

router.put(
  "/read/:id",
  authMiddleware,

  async (req, res) => {

    try {

      const notification =
        await Notification.findById(
          req.params.id
        );

      if (!notification) {

        return res.status(404).json({

          success: false,

          message:
            "Notification not found",
        });
      }

      notification.isRead =
        true;

      await notification.save();

      return res.status(200).json({

        success: true,

        message:
          "Notification marked as read",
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
// GET UNREAD COUNT
// ==================================================

router.get(
  "/unread-count",
  authMiddleware,

  async (req, res) => {

    try {

      const count =
        await Notification.countDocuments({

          user:
            req.user.userId,

          isRead: false,
        });

      return res.status(200).json({

        success: true,

        count,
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
// EXPORT ROUTER
// ==================================================

module.exports = router;