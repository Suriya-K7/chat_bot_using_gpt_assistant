//router config

const userRouter = require("express").Router();

const {
  registerUser,
  confirmUser,
  loginUser,
  updateUser,
  forgotPassword,
  resetPassword,
} = require("../controllers/userController");

userRouter.post("/api/user/register", registerUser);
userRouter.patch("/api/user/confirm/:id", confirmUser);
userRouter.post("/api/user/login", loginUser);
userRouter.patch("/api/user/updateuser", updateUser);
userRouter.post("/api/user/forgotpassword", forgotPassword);
userRouter.patch("/api/user/resetpassword/:resetToken", resetPassword);

module.exports = userRouter;
