const path = require("path");
const { loadEnvFile } = require("../lib/env");
const { getAiStatus } = require("../lib/openai-analysis");

loadEnvFile(path.resolve(__dirname, ".."));

module.exports = async function handler(req, res) {
  res.status(200).json(getAiStatus());
};
