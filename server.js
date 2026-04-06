const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const { loadEnvFile } = require("./lib/env");
const { analyzeInterviewWithAI, getAiStatus } = require("./lib/openai-analysis");

const ROOT_DIR = __dirname;
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

loadEnvFile(ROOT_DIR);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, getAiStatus());
  }

  if (url.pathname === "/api/analyze" && req.method === "POST") {
    return handleAnalyze(req, res);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  return serveStatic(url.pathname, res);
});

const PORT = Number(process.env.PORT || 3000);
server.listen(PORT, () => {
  console.log(`Signal Studio running at http://localhost:${PORT}`);
});

async function handleAnalyze(req, res) {
  try {
    const body = await readJsonBody(req);
    const rawInput = typeof body.rawInput === "string" ? body.rawInput.trim() : "";

    if (!rawInput) {
      return sendJson(res, 400, { error: "Missing rawInput in request body." });
    }

    const analysis = await analyzeInterviewWithAI(rawInput);
    return sendJson(res, 200, analysis);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return sendJson(res, statusCode, {
      error: error.message || "AI analysis failed."
    });
  }
}

async function serveStatic(requestPath, res) {
  const normalizedPath = requestPath === "/" ? "/index.html" : requestPath;
  const resolvedPath = path.resolve(ROOT_DIR, `.${normalizedPath}`);

  if (!resolvedPath.startsWith(ROOT_DIR)) {
    return sendText(res, 403, "Forbidden");
  }

  try {
    const file = await fs.readFile(resolvedPath);
    const ext = path.extname(resolvedPath).toLowerCase();
    const type = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(file);
  } catch (error) {
    if (normalizedPath !== "/index.html") {
      return serveStatic("/", res);
    }

    sendText(res, 404, "Not found");
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function sendText(res, statusCode, text) {
  res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

async function readJsonBody(req) {
  let raw = "";

  for await (const chunk of req) {
    raw += chunk;
  }

  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    const parseError = new Error("Request body must be valid JSON.");
    parseError.statusCode = 400;
    throw parseError;
  }
}
