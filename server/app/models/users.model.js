const mongoose = require("mongoose");
const { commonTransform } = require("../constants/models.constants");
const Schema = mongoose.Schema;

const UserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: {
      type: String,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },
    password: { type: String, required: true },
    userType: { type: String, default: "client" },
    emailVerified: { type: Boolean, default: false },
  },
  commonTransform,
);

const userModel = mongoose.model("user", UserSchema);

module.exports = userModel;
