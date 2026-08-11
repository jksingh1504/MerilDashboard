const userModel = require("../models/users.model");
const { hashPassword, comparePassword } = require("../utils/password.utils");
const { AppError } = require("../utils/AppError");
const errorMessages = require("../constants/errorMessage.constants");

async function createUser(userDetails) {
  const { username, email, password, userType } = userDetails;

  if (!username || !email || !password) {
    throw new AppError(errorMessages.MISSING_USER_FIELDS, 400);
  }

  const hashedPassword = await hashPassword(password);

  const newUser = new userModel({
    username,
    email,
    password: hashedPassword,
    userType,
  });

  await newUser.save();
  return newUser;
}

async function loginUser(credentials) {
  const { email, password } = credentials;

  if (!email || !password) {
    throw new AppError(errorMessages.MISSING_LOGIN_FIELDS, 400);
  }

  const user = await userModel.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new AppError(errorMessages.INVALID_CREDENTIALS, 401);
  }

  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(errorMessages.INVALID_CREDENTIALS, 401);
  }

  return user;
}

async function getUserById(userId) {
  if (!userId) {
    throw new AppError(errorMessages.MISSING_USER_ID, 400);
  }

  const user = await userModel.findById(userId);

  if (!user) {
    throw new AppError(errorMessages.USER_NOT_FOUND, 404);
  }

  return user;
}

async function getCurrentUser(userId) {
  return getUserById(userId);
}

module.exports = {
  createUserService: createUser,
  loginUserService: loginUser,
  getUserByIdService: getUserById,
  getCurrentUserService: getCurrentUser,
};
