const jwt = require("jsonwebtoken");

module.exports = (

  req,
  res,
  next

) => {

  try {

    // ==================================================
    // GET TOKEN
    // ==================================================

    const authHeader =
      req.headers.authorization;

    if (!authHeader) {

      return res.status(401).json({

        success: false,

        message: "No token provided",
      });
    }

    // ==================================================
    // EXTRACT TOKEN
    // ==================================================

    const token =
      authHeader.split(" ")[1];

    // ==================================================
    // VERIFY TOKEN
    // ==================================================

    const decoded =
      jwt.verify(

        token,

        process.env.JWT_SECRET
      );

    // ==================================================
    // SAVE USER
    // ==================================================

    req.user = {

      userId:
        decoded.userId,
    };

    next();

  } catch (error) {

    console.log(
      "JWT ERROR:",
      error.message
    );

    return res.status(401).json({

      success: false,

      message:
        "Invalid token",
    });
  }
};