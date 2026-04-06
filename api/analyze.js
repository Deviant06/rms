const path = require("path");
const { loadEnvFile } = require("../lib/env");
const { analyzeInterviewWithAI } = require("../lib/openai-analysis");

loadEnvFile(path.resolve(__dirname, ".."));

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const rawInput = typeof body.rawInput === "string" ? body.rawInput.trim() : "";

    if (!rawInput) {
      res.status(400).json({ error: "Missing rawInput in request body." });
      return;
    }

    const analysis = await analyzeInterviewWithAI(rawInput);
    res.status(200).json(analysis);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      error: error.message || "AI analysis failed."
    });
  }
};

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string") {
    return JSON.parse(req.body);
  }

  let raw = "";

  for await (const chunk of req) {
    raw += chunk;
  }

  return raw ? JSON.parse(raw) : {};
}
