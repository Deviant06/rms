const fs = require("fs");
const path = require("path");

let loaded = false;

function loadEnvFile(rootDir) {
  if (loaded) {
    return;
  }

  const envPath = path.join(rootDir, ".env");

  if (!fs.existsSync(envPath)) {
    loaded = true;
    return;
  }

  const contents = fs.readFileSync(envPath, "utf8");
  const lines = contents.split(/\r?\n/);

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    value = value.replace(/^['"]|['"]$/g, "");

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  });

  loaded = true;
}

module.exports = {
  loadEnvFile
};
