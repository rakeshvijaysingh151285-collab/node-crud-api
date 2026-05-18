const db = require("../db");
const { validationResult } = require("express-validator");
const logger = require("../utils/logger");
const jwt = require("jsonwebtoken");


exports.loginUser = async (req, res) => {
   // Generate JWT token
    const token = jwt.sign(
      {
        email: 'r@gmail.com',
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.json({
      token,
    });    

};

// CREATE
exports.createUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn("Validation failed for create user");
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email } = req.body;
    logger.info(`Creating user: ${name} (${email})`);
    const [result] = await db.execute(
      "INSERT INTO users (name, email) VALUES (?, ?)",
      [name, email]
    );
    logger.info(`User created successfully with ID: ${result.insertId}`);
    res.json({ id: result.insertId, name, email });
  } catch (err) {
    logger.error(`Error creating user: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// READ ALL
exports.getUsers = async (req, res) => {
  try {
    logger.info("Fetching all users");
    const [rows] = await db.execute("SELECT * FROM users");
    logger.info(`Retrieved ${rows.length} users`);
    res.json(rows);
  } catch (err) {
    logger.error(`Error fetching users: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// READ ONE
exports.getUserById = async (req, res) => {
  try {
    logger.info(`Fetching user with ID: ${req.params.id}`);
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE id = ?",
      [req.params.id]
    );
    if (!rows[0]) {
      logger.warn(`User not found with ID: ${req.params.id}`);
      return res.status(404).json({ error: "User not found" });
    }
    logger.info(`User found: ${rows[0].name}`);
    res.json(rows[0]);
  } catch (err) {
    logger.error(`Error fetching user: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
exports.updateUser = async (req, res) => {
  try {
    const { name, email } = req.body;
    await db.execute(
      "UPDATE users SET name = ?, email = ? WHERE id = ?",
      [name, email, req.params.id]
    );
    res.json({ message: "User updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
exports.deleteUser = async (req, res) => {
  try {
    await db.execute(
      "DELETE FROM users WHERE id = ?",
      [req.params.id]
    );
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};