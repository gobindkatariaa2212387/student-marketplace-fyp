const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");

const crypto = require("crypto");


// ==================================================
// USER SCHEMA
// ==================================================

const UserSchema =
  new mongoose.Schema(

    {

      // ==================================================
      // BASIC INFO
      // ==================================================

      name: {

        type: String,

        required: true,

        trim: true,
      },

      email: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true,
      },

      password: {

        type: String,

        required: true,

        minlength: 6,
      },


      // ==================================================
      // ROLE
      // ==================================================

      role: {

        type: String,

        enum: [
          "student",
          "admin",
        ],

        default: "student",
      },


      // ==================================================
      // APPROVAL
      // ==================================================

      isApproved: {

        type: Boolean,

        default: false,
      },


      // ==================================================
      // BLOCK USER
      // ==================================================

      isBlocked: {

        type: Boolean,

        default: false,
      },


      // ==================================================
      // EMAIL VERIFICATION
      // ==================================================

      isVerified: {

        type: Boolean,

        default: false,
      },

      verificationToken: {

        type: String,
      },


      // ==================================================
      // PASSWORD RESET
      // ==================================================

      resetPasswordToken: {

        type: String,
      },

      resetPasswordExpire: {

        type: Date,
      },

    },

    {

      timestamps: true,
    }
  );


// ==================================================
// HASH PASSWORD BEFORE SAVE
// ==================================================

UserSchema.pre(

  "save",

  async function () {

    // ONLY HASH IF PASSWORD MODIFIED

    if (
      !this.isModified(
        "password"
      )
    ) {

      return;
    }

    // GENERATE SALT

    const salt =
      await bcrypt.genSalt(10);

    // HASH PASSWORD

    this.password =
      await bcrypt.hash(

        this.password,

        salt
      );
  }

);


// ==================================================
// MATCH PASSWORD
// ==================================================

UserSchema.methods.matchPassword =
  async function (
    enteredPassword
  ) {

    return await bcrypt.compare(

      enteredPassword,

      this.password
    );
  };


// ==================================================
// GENERATE RESET TOKEN
// ==================================================

UserSchema.methods.getResetPasswordToken =
  function () {

    const resetToken =

      crypto
        .randomBytes(20)
        .toString("hex");

    this.resetPasswordToken =

      crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    this.resetPasswordExpire =

      Date.now() +
      10 * 60 * 1000;

    return resetToken;
  };


// ==================================================
// EXPORT MODEL
// ==================================================

module.exports =
  mongoose.model(
    "User",
    UserSchema
  );