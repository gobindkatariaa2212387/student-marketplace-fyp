const express =
  require("express");

const router =
  express.Router();

const Review =
  require("../models/Review");

const authMiddleware =
  require("../middleware/authMiddleware");


// ==================================================
// CREATE REVIEW
// ==================================================

router.post(

  "/:serviceId",

  authMiddleware,

  async (req, res) => {

    try {

      const {
        rating,
        comment,
      } = req.body;


      const review =
        await Review.create({

          service:
            req.params.serviceId,

          user:
            req.user.userId,

          rating,

          comment,
        });


      res.status(201).json({

        success: true,

        message:
          "Review Added Successfully",

        review,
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
// GET SERVICE REVIEWS
// ==================================================

router.get(

  "/:serviceId",

  async (req, res) => {

    try {

      const reviews =
        await Review.find({

          service:
            req.params.serviceId,
        })

        .populate(
          "user",
          "name"
        )

        .sort({
          createdAt: -1,
        });


      res.status(200).json({

        success: true,

        reviews,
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