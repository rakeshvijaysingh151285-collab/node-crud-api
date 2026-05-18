require("dotenv").config();
const express = require("express");
const jwt = require("jsonwebtoken");

const logger = require("./utils/logger");

const app = express();
app.use(express.json());

const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  logger.info(`Server listening on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  logger.error("Server error:", err);
  process.exit(1);
});

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`[${req.method}] ${req.url}`);
  
  // Log response
  res.on("finish", () => {
    logger.info(`[${req.method}] ${req.url} - Status: ${res.statusCode}`);
  });
  next();
});

