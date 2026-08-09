const userModel = require("../models/users.model");

async function createUser(userDetails) {
  try {
    const newUser = new userModel(userDetails);
    await newUser.save();
    return newUser;
  } catch (error) {
    throw error;
  }
}

module.exports = { createUserService: createUser };
