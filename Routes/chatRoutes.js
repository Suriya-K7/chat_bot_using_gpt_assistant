//router config

const userRouter = require("express").Router();

const {
  handleMessage,
  getChatLog,
  getAllChatLogBySessionToken,
  getAllSessionToken,
} = require("../controllers/chatController");

userRouter.post("/api/chat", handleMessage);
userRouter.get("/api/chat/getchatlog/:id", getChatLog);
userRouter.get("/api/chat/getchatlogbysession", getAllChatLogBySessionToken);
userRouter.get("/api/chat/getAllSessionLogs", getAllSessionToken);

module.exports = userRouter;
