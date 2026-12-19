

require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const Vote = require("./models/Vote");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Ensure the unique vote index exists
    await Vote.init();

    console.log("Vote indexes initialized successfully");

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

