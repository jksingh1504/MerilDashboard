const bcrypt = require("bcryptjs");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
const PASSWORD_PEPPER = process.env.PASSWORD_PEPPER || "";

function applyPepper(password) {
  return `${password}${PASSWORD_PEPPER}`;
}

async function hashPassword(password) {
  return bcrypt.hash(applyPepper(password), SALT_ROUNDS);
}

async function comparePassword(password, hashedPassword) {
  return bcrypt.compare(applyPepper(password), hashedPassword);
}

module.exports = {
  hashPassword,
  comparePassword,
};
