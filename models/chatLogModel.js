const mongoose = require("mongoose");

const chatlogSchema = new mongoose.Schema(
  {
    data: {
      type: String,
      required: [true, "Prompt data required"],
    },
    role: {
      type: String,
      required: [true, "Recipient is required"],
    },
    sessionToken: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "sessiontoken",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("chatlog", chatlogSchema, "chatlogs");
