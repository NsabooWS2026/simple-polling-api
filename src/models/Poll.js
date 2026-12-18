
const mongoose = require("mongoose");

// Schema for individual poll options
const optionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Option text is required"],
      trim: true
    }
  },
  { _id: false }
);

// Main Poll Schema
const pollSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Poll question is required"],
      trim: true,
      maxlength: [300, "Question cannot exceed 300 characters"]
    },

    options: {
      type: [optionSchema],
      required: true,
      validate: {
        validator: function (options) {
          if (!Array.isArray(options) || options.length < 2) {
            return false;
          }

          const normalized = options.map(option =>
            option.text.toLowerCase()
          );

          return new Set(normalized).size === normalized.length;
        },
        message: "A poll must have at least two unique options"
      }
    }
  },
  {
    timestamps: true
  }
);

const Poll = mongoose.model("Poll", pollSchema);

module.exports = Poll;
