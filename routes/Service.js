const express = require("express");

const router = express.Router();

const Service =
  require("../models/Service");

const Notification =
  require("../models/Notification");

const User =
  require("../models/User");

const authMiddleware =
  require("../middleware/authMiddleware");

const upload =
  require("../middleware/uploadMiddleware");


// ==================================================
// CREATE SERVICE
// ==================================================

router.post(

  "/",

  authMiddleware,

  upload.single("image"),

  async (req, res) => {

    try {

      const service =
        await Service.create({

          title:
            req.body.title,

          description:
            req.body.description,

          category:
            req.body.category,

          price:
            req.body.price,

          image:
            req.file
              ? req.file.filename
              : "",

          user:
            req.user.userId,

          status:
            "Pending",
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
            "New Service Created",

          message:
            `${service.title} was created by a student`,

          type:
            "service",
        });
      }


      res.status(201).json({

        success: true,

        message:
          "Service Created Successfully",

        service,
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
// GET ALL APPROVED SERVICES
// ==================================================

router.get(

  "/",

  async (req, res) => {

    try {

      const services =
        await Service.find({

          status: "Approved",

          isActive: true,
        })

        .populate(
          "user",
          "name email"
        )

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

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


// ==================================================
// SEARCH SERVICES
// ==================================================

router.get(

  "/search",

  async (req, res) => {

    try {

      const keyword =
        req.query.keyword;

      const services =
        await Service.find({

          status: "Approved",

          isActive: true,

          title: {

            $regex: keyword,

            $options: "i",
          },
        });

      res.status(200).json({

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


// ==================================================
// CATEGORY FILTER
// ==================================================

router.get(

  "/category/:category",

  async (req, res) => {

    try {

      const services =
        await Service.find({

          category:
            req.params.category,

          status:
            "Approved",

          isActive:
            true,
        });

      res.status(200).json({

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


// ==================================================
// POPULAR SERVICES
// ==================================================

router.get(

  "/popular",

  async (req, res) => {

    try {

      const services =
        await Service.find({

          status:
            "Approved",

          isActive:
            true,
        })

        .sort({
          views: -1,
        })

        .limit(5);

      res.status(200).json({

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


// ==================================================
// RECOMMENDED SERVICES
// ==================================================

router.get(

  "/recommended",

  async (req, res) => {

    try {

      const services =
        await Service.find({

          status:
            "Approved",

          isActive:
            true,
        })

        .sort({
          rating: -1,
        })

        .limit(5);

      res.status(200).json({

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


// ==================================================
// GET MY SERVICES
// ==================================================

router.get(

  "/my",

  authMiddleware,

  async (req, res) => {

    try {

      const services =
        await Service.find({

          user:
            req.user.userId,
        })

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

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


// ==================================================
// GET SINGLE SERVICE
// ==================================================

router.get(

  "/:id",

  async (req, res) => {

    try {

      const service =
        await Service.findById(
          req.params.id
        )

        .populate(
          "reviews.user",
          "name"
        );

      if (!service) {

        return res.status(404).json({

          success: false,

          message:
            "Service not found",
        });
      }

      service.views += 1;

      await service.save();

      res.status(200).json({

        success: true,

        service,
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
// ADD REVIEW
// ==================================================

router.post(

  "/:id/review",

  authMiddleware,

  async (req, res) => {

    try {

      const {
        rating,
        comment,
      } = req.body;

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

      const alreadyReviewed =
        service.reviews.find(

          (review) =>

            review.user.toString() ===

            req.user.userId
        );

      if (alreadyReviewed) {

        return res.status(400).json({

          success: false,

          message:
            "You already reviewed this service",
        });
      }

      const review = {

        user:
          req.user.userId,

        name:
          req.user.name,

        rating:
          Number(rating),

        comment,
      };

      service.reviews.push(
        review
      );

      service.numReviews =
        service.reviews.length;

      service.rating =

        service.reviews.reduce(

          (acc, item) =>

            item.rating + acc,

          0

        ) /

        service.reviews.length;

      await service.save();

      res.status(201).json({

        success: true,

        message:
          "Review Added Successfully",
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
// UPDATE SERVICE
// ==================================================

router.put(

  "/:id",

  authMiddleware,

  async (req, res) => {

    try {

      const service =
        await Service.findByIdAndUpdate(

          req.params.id,

          req.body,

          {
            new: true,
          }
        );

      res.status(200).json({

        success: true,

        message:
          "Service Updated Successfully",

        service,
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
// DELETE SERVICE
// ==================================================

router.delete(

  "/:id",

  authMiddleware,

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

      await service.deleteOne();

      res.status(200).json({

        success: true,

        message:
          "Service Deleted Successfully",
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
// ACTIVATE / DEACTIVATE SERVICE
// ==================================================

router.put(

  "/toggle/:id",

  authMiddleware,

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

      service.isActive =
        !service.isActive;

      await service.save();

      res.status(200).json({

        success: true,

        message:
          service.isActive

            ? "Service Activated"

            : "Service Deactivated",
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