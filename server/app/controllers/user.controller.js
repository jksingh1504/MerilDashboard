const { createUserService } = require("../services/user.services");

async function createUser(req, res, next) {
  try {
    const user = await createUserService(req.body);
    return res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

module.exports = { createUser };