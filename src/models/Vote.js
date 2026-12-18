
const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    pollId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Poll",
      required: true
    },

    optionIndex: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Option index must be an integer"
      }
    },

    voterKey: {
      type: String,
      required: true,
      select: false
    }
  },
  {
    timestamps: true
  }
);

// Prevent the same voter from voting twice
// in the same poll.
voteSchema.index(
  { pollId: 1, voterKey: 1 },
  { unique: true }
);

const Vote = mongoose.model("Vote", voteSchema);

module.exports = Vote;
