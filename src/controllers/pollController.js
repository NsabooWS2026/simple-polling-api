
const mongoose = require("mongoose");
const Poll = require("../models/Poll");
const Vote = require("../models/Vote");

// ========================================
// 1. CREATE A NEW POLL
// POST /api/polls
// ========================================

const createPoll = async (req, res, next) => {
  try {
    const { question, options } = req.body;

    // Validate question
    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Poll question is required"
      });
    }

    // Validate options
    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least two options are required"
      });
    }

    // Validate individual options
    if (
      options.some(
        option =>
          typeof option !== "string" ||
          !option.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every option must be a non-empty string"
      });
    }

    // Normalize option text
    const cleanedOptions = options.map(option =>
      option.trim()
    );

    // Check duplicate options
    const normalizedOptions = cleanedOptions.map(option =>
      option.toLowerCase()
    );

    if (
      new Set(normalizedOptions).size !==
      normalizedOptions.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Duplicate options are not allowed"
      });
    }

    // Create poll in MongoDB
    const poll = await Poll.create({
      question: question.trim(),
      options: cleanedOptions.map(text => ({ text }))
    });

    return res.status(201).json({
      success: true,
      message: "Poll created successfully",
      data: poll
    });

  } catch (error) {
    next(error);
  }
};


// ========================================
// 2. GET ALL POLLS
// GET /api/polls
// ========================================


const getAllPolls = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      100
    );

    const skip = (page - 1) * limit;

    const [polls, totalPolls] = await Promise.all([
      Poll.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Poll.countDocuments()
    ]);

    const pollIds = polls.map(poll => poll._id);

    const voteCounts = await Vote.aggregate([
      {
        $match: {
          pollId: { $in: pollIds }
        }
      },
      {
        $group: {
          _id: {
            pollId: "$pollId",
            optionIndex: "$optionIndex"
          },
          count: { $sum: 1 }
        }
      }
    ]);

    const countsByPoll = {};

    voteCounts.forEach(item => {
      const pollId = item._id.pollId.toString();
      const optionIndex = item._id.optionIndex;

      if (!countsByPoll[pollId]) {
        countsByPoll[pollId] = {};
      }

      countsByPoll[pollId][optionIndex] = item.count;
    });

    const result = polls.map(poll => {
      const counts = countsByPoll[poll._id.toString()] || {};

      const options = poll.options.map((option, index) => ({
        text: option.text,
        votes: counts[index] || 0
      }));

      const totalVotes = options.reduce(
        (sum, option) => sum + option.votes,
        0
      );

      return { ...poll, options, totalVotes };
    });

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPolls / limit),
        totalPolls,
        limit
      },
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};


// ========================================
// 3. GET SINGLE POLL WITH VOTE COUNTS
// GET /api/polls/:id
// ========================================

const getPollById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid poll ID"
      });
    }

    // Find poll
    const poll = await Poll.findById(id).lean();

    if (!poll) {
      return res.status(404).json({
        success: false,
        message: "Poll not found"
      });
    }

    // Calculate votes for each option
    const voteCounts = await Vote.aggregate([
      {
        $match: {
          pollId: new mongoose.Types.ObjectId(id)
        }
      },
      {
        $group: {
          _id: "$optionIndex",
          count: { $sum: 1 }
        }
      }
    ]);

    // Convert aggregation results into a lookup object
    const countsMap = {};

    voteCounts.forEach(item => {
      countsMap[item._id] = item.count;
    });

    // Attach counts to options
    const options = poll.options.map((option, index) => ({
      text: option.text,
      votes: countsMap[index] || 0
    }));

    const totalVotes = options.reduce(
      (sum, option) => sum + option.votes,
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        ...poll,
        options,
        totalVotes
      }
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  createPoll,
  getAllPolls,
  getPollById
};
