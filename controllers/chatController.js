const SessionToken = require("../models/sessionTokenModel");
const ChatLog = require("../models/chatLogModel");
const crypto = require("crypto");
const { JWT_SECRET, OPENAI_API_KEY } = require("../utils/config");
const User = require("../models/userModel");
const { getTokenFrom, assistantApi } = require("../utils/helper");
const jwt = require("jsonwebtoken");
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

const handleMessage = async (req, res) => {
  try {
    const { sessionToken, userData } = req.body;

    const matchedToken = await SessionToken.findOne({
      sessionToken: sessionToken,
      expiresAt: { $gt: Date.now() },
    });

    if (!matchedToken?.id) {
      // if session expired created new session
      let newToken = crypto.randomBytes(32).toString("hex");

      const hashedToken = crypto
        .createHash("sha256")
        .update(newToken)
        .digest("hex");

      //create new threadId to start conversation
      const thread = await openai.beta.threads.create();

      // Save session Token to DB
      const newSessionToken = await new SessionToken({
        sessionToken: hashedToken,
        threadId: thread.id,
        createdAt: Date.now(),
        expiresAt: Date.now() + 30 * (60 * 1000), // Thirty minutes
      }).save();

      const newUserChat = await ChatLog.create({
        data: userData,
        role: "user",
        sessionToken: newSessionToken._id,
      });

      const assistantOutput = await assistantApi(
        userData,
        newSessionToken.threadId
      );

      const newAssistantChat = await ChatLog.create({
        data: assistantOutput,
        role: "bot",
        sessionToken: newSessionToken._id,
      });

      newSessionToken.chatLog = await newSessionToken.chatLog.concat(
        newUserChat._id,
        newAssistantChat._id
      );

      await newSessionToken.save();

      const allNewChatLog = await ChatLog.find({
        sessionToken: newSessionToken._id,
      });

      res.status(200).json({ newSessionToken, allNewChatLog });
      return;
    }

    const assistantOutput = await assistantApi(userData, matchedToken.threadId);

    const newUserChat = await ChatLog.create({
      data: userData,
      role: "user",
      sessionToken: matchedToken._id,
    });

    const newAssistantChat = await ChatLog.create({
      data: assistantOutput,
      role: "bot",
      sessionToken: matchedToken._id,
    });

    matchedToken.chatLog = matchedToken.chatLog.concat(
      newUserChat._id,
      newAssistantChat._id
    );

    await matchedToken.save();

    res.status(200).json(assistantOutput);
    return;
  } catch (error) {
    console.log(error);
    return res.status(400).json({ message: error.message });
  }
};

const getChatLog = async (req, res) => {
  try {
    const sessionToken = req.params.id;

    const matchedToken = await SessionToken.findOne({
      sessionToken: sessionToken,
      expiresAt: { $gt: Date.now() },
    });

    if (sessionToken == "") {
      res.status(200).json({ message: "Session Expired" });
      return;
    } else if (!matchedToken) {
      res.status(200).json({ message: "Session Expired" });
      return;
    } else {
      const chatLogs = await ChatLog.find({
        sessionToken: matchedToken._id,
      });

      res.status(200).json({ chatLogs });
    }
    return;
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
};

const getAllChatLogBySessionToken = async (req, res) => {
  try {
    const token = getTokenFrom(req);

    if (!token) {
      return res.status(401).json({ message: "Not Authorized" });
    }

    const decodedToken = jwt.verify(token, JWT_SECRET);

    if (!decodedToken.id) {
      return res
        .status(401)
        .json({ message: "session timeout please login again" });
    }

    const admin = await User.findOne({ _id: decodedToken.id });

    if (!admin) {
      return res
        .status(401)
        .json({ message: "not authorized, Please contact your admin" });
    }

    const { sessionToken } = req.body;

    // fIND sessionToken in DB
    const matchedToken = await SessionToken.findOne({
      sessionToken: sessionToken,
    });

    if (!matchedToken) {
      res.status(200).json({ message: "session log not found" });
      return;
    }

    const chatLogs = await ChatLog.find({
      sessionToken: matchedToken._id,
    });

    res.status(200).json({ chatLogs });
    return;
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getAllSessionToken = async (req, res) => {
  try {
    const token = getTokenFrom(req);

    if (!token) {
      return res.status(401).json({ message: "Not Authorized" });
    }

    const decodedToken = jwt.verify(token, JWT_SECRET);

    if (!decodedToken.id) {
      return res
        .status(401)
        .json({ message: "session timeout please login again" });
    }

    const admin = await User.findOne({ _id: decodedToken.id });

    if (!admin) {
      return res
        .status(401)
        .json({ message: "not authorized, Please contact your admin" });
    }

    const sessionToken = await SessionToken.find().populate("chatLog");

    res.status(200).json({ sessionToken });
    return;
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  handleMessage,
  getChatLog,
  getAllChatLogBySessionToken,
  getAllSessionToken,
};
