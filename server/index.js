const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { connectDB } = require("./app/utils/DB_configs.js");
const routes = require("./app/routes");
const errorHandler = require("./app/middlewares/errorHandler");

const PORT = process.env.PORT;
const MONGO_URL = process.env.MONGO_URL;

const app = express();
app.use(express.json(), cors());

// all server routes goes here
app.get("/", (req, res) => {
  res.status(200).json("home page");
});

app.use("/api", routes);
app.use(errorHandler);

app.listen(3000, async function () {
  console.log("app started at port : ", PORT);
  // await connectDB(MONGO_URL);
});