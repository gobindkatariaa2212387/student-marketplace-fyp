const express = require("express");

const router = express.Router();

const Setting =
  require("../models/Settings");



// ==================================================
// GET SETTINGS
// ==================================================

router.get("/", async (req, res) => {

  try {

    let settings =
      await Setting.findOne();

    // CREATE DEFAULT SETTINGS
    if (!settings) {

      settings =
        await Setting.create({});
    }

    res.status(200).json({

      success: true,

      settings,

    });

  } catch (error) {

    res.status(500).json({

      success: false,

      message: error.message,

    });
  }
});



// ==================================================
// UPDATE SETTINGS
// ==================================================

router.put("/", async (req, res) => {

  try {

    let settings =
      await Setting.findOne();

    // CREATE IF NOT EXISTS
    if (!settings) {

      settings =
        await Setting.create({});
    }

    // UPDATE SETTINGS
    settings.platformName =
      req.body.platformName ||
      settings.platformName;

    settings.contactEmail =
      req.body.contactEmail ||
      settings.contactEmail;

    settings.maintenanceMode =
      req.body.maintenanceMode;

    settings.allowRegistration =
      req.body.allowRegistration;

    await settings.save();

    res.status(200).json({

      success: true,

      message:
        "Settings Updated Successfully",

      settings,

    });

  } catch (error) {

    res.status(500).json({

      success: false,

      message: error.message,

    });
  }
});



// ==================================================
// EXPORT ROUTER
// ==================================================

module.exports = router;