const multer =
  require("multer");

const path =
  require("path");


// ==================================================
// STORAGE CONFIG
// ==================================================

const storage =
  multer.diskStorage({

    destination:
      function (
        req,
        file,
        cb
      ) {

        cb(
          null,
          "uploads/"
        );
      },

    filename:
      function (
        req,
        file,
        cb
      ) {

        cb(

          null,

          Date.now() +

          path.extname(
            file.originalname
          )
        );
      },
  });


// ==================================================
// FILE FILTER
// ==================================================

const fileFilter =
  (req, file, cb) => {

    const allowedTypes =

      /jpeg|jpg|png/;

    const isValid =

      allowedTypes.test(
        file.mimetype
      );

    if (isValid) {

      cb(null, true);

    } else {

      cb(
        new Error(
          "Only images allowed"
        )
      );
    }
  };


// ==================================================
// MULTER UPLOAD
// ==================================================

const upload =
  multer({

    storage,

    fileFilter,
  });

module.exports = upload;