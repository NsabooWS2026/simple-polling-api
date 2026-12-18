
const crypto = require("crypto");

const hashIP = (ip) => {
  if (!ip) {
    throw new Error("Unable to identify voter IP");
  }

  const secret = process.env.IP_HASH_SECRET;

  if (!secret) {
    throw new Error("IP_HASH_SECRET is not configured");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(ip)
    .digest("hex");
};

module.exports = hashIP;
