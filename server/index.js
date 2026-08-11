const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const { connectDB } = require("./app/utils/DB_configs.js");
const routes = require("./app/routes");
const errorHandler = require("./app/middlewares/errorHandler");

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3001";

const app = express();

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// all server routes goes here
app.get("/", (req, res) => {
  res.status(200).json("home page");
});

app.use("/api", routes);
app.use(errorHandler);

app.listen(PORT, async function () {
  console.log("app started at port : ", PORT);
  await connectDB(MONGO_URL);
});
