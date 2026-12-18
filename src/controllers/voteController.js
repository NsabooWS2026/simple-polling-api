
const mongoose = require("mongoose");
const Poll = require("../models/Poll");
const Vote = require("../models/Vote");
const hashIP = require("../utils/hashIP");

// ========================================
// CAST A VOTE
// POST /api/polls/:id/vote
// ========================================

const castVote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { optionIndex } = req.body;

    // 1. Validate Poll ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid poll ID"
      });
    }

    // 2. Validate option index
    if (
      !Number.isInteger(optionIndex) ||
      optionIndex < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid option index is required"
      });
    }

    // 3. Find the poll
    const poll = await Poll.findById(id);

    if (!poll) {
      return res.status(404).json({
        success: false,
        message: "Poll not found"
      });
    }

    // 4. Check whether the selected option exists
    if (optionIndex >= poll.options.length) {
      return res.status(400).json({
        success: false,
        message: "Invalid option selected"
      });
    }

    // 5. Identify voter using their IP
    const voterIP = req.ip;

    const voterKey = hashIP(voterIP);

    // 6. Save vote
    // MongoDB's unique index prevents duplicate votes.
    try {
      await Vote.create({
        pollId: poll._id,
        optionIndex,
        voterKey
      });
    } catch (error) {
      // Duplicate key error
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "You have already voted in this poll"
        });
      }

      throw error;
    }

    // 7. Return successful response
    return res.status(201).json({
      success: true,
      message: "Your vote has been recorded successfully",
      data: {
        pollId: poll._id,
        selectedOption: poll.options[optionIndex].text,
        optionIndex
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { castVote };
