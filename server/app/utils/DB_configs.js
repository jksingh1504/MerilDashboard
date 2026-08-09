const mongoose = require("mongoose");

async function connectDB(DB_URL) {
  await mongoose.connect(DB_URL);
  console.log("connected to database!");
}

module.exports = { connectDB };