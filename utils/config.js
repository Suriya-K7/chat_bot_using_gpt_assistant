const OPENAI_API_KEY = process.env.API_KEY;
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const JWT_SECRET = process.env.JWT_SECRET;
const BEURL = process.env.BEURL;
const FRONTEND_URL = process.env.FRONTEND_URL;
const ASSISTANT_ID = process.env.ASSISTANT_ID;
const PATTERN = /^[a-zA-Z0-9._%+-]+@wl\.team$/;
const PATTERN2 = /^[a-zA-Z0-9._%+-]+@websitelearners\.com$/;

module.exports = {
  OPENAI_API_KEY,
  MONGO_URI,
  PORT,
  EMAIL_PASS,
  EMAIL_USER,
  JWT_SECRET,
  BEURL,
  FRONTEND_URL,
  PATTERN,
  PATTERN2,
  ASSISTANT_ID,
};
