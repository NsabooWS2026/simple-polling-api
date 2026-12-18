

const express = require("express");

const { body, param, validationResult } = require("express-validator");

const {
  createPoll,
  getAllPolls,
  getPollById
} = require("../controllers/pollController");

const { castVote } = require("../controllers/voteController");

const router = express.Router();

// Reusable validation error handler
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

// Create a poll
router.post(
  "/",
  [
    body("question")
      .isString()
      .withMessage("Question must be a string")
      .trim()
      .notEmpty()
      .withMessage("Poll question is required")
      .isLength({ max: 300 })
      .withMessage("Question cannot exceed 300 characters"),

    body("options")
      .isArray({ min: 2 })
      .withMessage("At least two options are required"),

    body("options.*")
      .isString()
      .withMessage("Every option must be a string")
      .trim()
      .notEmpty()
      .withMessage("Options cannot be empty")
  ],
  validateRequest,
  createPoll
);

// Get all polls
router.get("/", getAllPolls);

// Get a single poll
router.get(
  "/:id",
  [
    param("id")
      .isMongoId()
      .withMessage("Invalid poll ID")
  ],
  validateRequest,
  getPollById
);

// Vote on a poll
router.post(
  "/:id/vote",
  [
    param("id")
      .isMongoId()
      .withMessage("Invalid poll ID"),

    body("optionIndex")
      .isInt({ min: 0 })
      .withMessage("Option index must be a non-negative integer")
      .toInt()
  ],
  validateRequest,
  castVote
);

module.exports = router;
