const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const routes = require("./app/routes");
const errorHandler = require("./app/middlewares/errorHandler");
const { connectDB } = require("./app/utils/DB_configs");

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3001";

const app = express();

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Meril API is running" });
});

app.use(async (req, res, next) => {
  try {
    await connectDB(process.env.MONGO_URL);
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api", routes);
app.use(errorHandler);

module.exports = app;
