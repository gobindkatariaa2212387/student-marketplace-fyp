const express = require("express");

const router = express.Router();

const Complaint =
  require("../models/Complaint");

const User =
  require("../models/User");

const Notification =
  require("../models/Notification");

const authMiddleware =
  require("../middleware/authMiddleware");


// ==================================================
// CREATE COMPLAINT
// ==================================================

router.post(

  "/",

  authMiddleware,

  async (req, res) => {

    try {

      const complaint =
        await Complaint.create({

          user:
            req.user.userId,

          subject:
            req.body.subject,

          message:
            req.body.message,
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
            "New Complaint",

          message:
            "A new complaint has been submitted",

          type:
            "complaint",
        });
      }


      res.status(201).json({

        success: true,

        message:
          "Complaint submitted successfully",

        complaint,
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
// GET ALL COMPLAINTS
// ==================================================

router.get(

  "/",

  async (req, res) => {

    try {

      const complaints =
        await Complaint.find()

        .populate(
          "user",
          "name email"
        )

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

        success: true,

        complaints,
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
// UPDATE COMPLAINT STATUS
// ==================================================

router.put(

  "/:id",

  async (req, res) => {

    try {

      const complaint =
        await Complaint.findById(
          req.params.id
        );

      if (!complaint) {

        return res.status(404).json({

          success: false,

          message:
            "Complaint not found",
        });
      }

      complaint.status =
        req.body.status;

      await complaint.save();

      res.status(200).json({

        success: true,

        message:
          "Complaint updated successfully",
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
// DELETE COMPLAINT
// ==================================================

router.delete(

  "/:id",

  async (req, res) => {

    try {

      await Complaint.findByIdAndDelete(
        req.params.id
      );

      res.status(200).json({

        success: true,

        message:
          "Complaint deleted successfully",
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

module.exports = router;