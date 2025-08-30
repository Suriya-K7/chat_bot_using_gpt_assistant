const mongoose = require("mongoose");

const tokenSchema = mongoose.Schema(
  {
    chatLog: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chatlog",
      },
    ],
    sessionToken: {
      type: String,
      required: true,
    },
    threadId: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const SessionToken = mongoose.model(
  "sessiontoken",
  tokenSchema,
  "sessiontokens"
);
module.exports = SessionToken;
