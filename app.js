const SAMPLE_INPUT = `Participant 1: I spend too much time jumping between spreadsheets, email, and chat. The work itself matters to me, but the handoff between teams feels messy and slow.
---
Participant 2: Our customers want updates faster. We usually know what needs to happen, but approvals and unclear ownership drag everything out. When communication is sharp, the whole project feels lighter.
---
Participant 3: I care a lot about the mission and the people here. Still, it can be stressful because the tools do not talk to each other and we repeat manual steps every week.
---
Participant 4: The strongest moments happen when we collaborate early. The hardest part is not effort, it is alignment. Everyone is trying, but priorities keep shifting.
---
Participant 5: I joined because I wanted growth. I am learning a lot, though onboarding was rough and I still wish there were clearer processes when something urgent lands.`;

const STOP_WORDS = new Set([
  "a",
  "about",
  "after",
  "again",
  "all",
  "also",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "between",
  "both",
  "but",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "doing",
  "down",
  "during",
  "each",
  "even",
  "few",
  "for",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "herself",
  "him",
  "himself",
  "his",
  "how",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "itself",
  "just",
  "me",
  "more",
  "most",
  "my",
  "myself",
  "no",
  "nor",
  "not",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "ourselves",
  "out",
  "over",
  "own",
  "really",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "themselves",
  "then",
  "there",
  "these",
  "they",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "why",
  "will",
  "with",
  "would",
  "you",
  "your",
  "yours",
  "yourself",
  "yourselves"
]);

const LOW_SIGNAL_WORDS = new Set([
  "everyone",
  "every",
  "feel",
  "felt",
  "good",
  "happen",
  "keep",
  "know",
  "lot",
  "matter",
  "much",
  "people",
  "project",
  "response",
  "something",
  "someone",
  "still",
  "thing",
  "trying",
  "usually",
  "week",
  "whole",
  "work",
  "want"
]);

const METHOD_DEFINITIONS = [
  {
    id: "descriptive",
    label: "Descriptive",
    description:
      "Summarizes the primary topic of an excerpt in a compact topical phrase."
  },
  {
    id: "process",
    label: "Process",
    description:
      "Uses gerund-style action labels to capture what is happening, unfolding, or being done."
  },
  {
    id: "in-vivo",
    label: "In Vivo",
    description:
      "Preserves the participant's own words as a code phrase whenever possible."
  },
  {
    id: "emotion",
    label: "Emotion",
    description:
      "Captures the feeling or affect signaled within the excerpt."
  }
];

const RESPONSE_COLUMN_HINTS = [
  "response",
  "responses",
  "answer",
  "answers",
  "feedback",
  "comment",
  "comments",
  "quote",
  "quotes",
  "excerpt",
  "excerpts",
  "statement",
  "statements",
  "text",
  "transcript",
  "transcripts",
  "remark",
  "remarks"
];

const LABEL_COLUMN_HINTS = [
  "participant",
  "participant id",
  "participant code",
  "respondent",
  "respondent id",
  "interviewee",
  "user",
  "customer",
  "stakeholder",
  "employee",
  "name",
  "label",
  "case",
  "id",
  "code"
];

const CONTEXT_COLUMN_HINTS = [
  "question",
  "prompt",
  "topic",
  "theme",
  "category",
  "segment",
  "source"
];

const METADATA_COLUMN_HINTS = [
  "timestamp",
  "date",
  "time",
  "email",
  "phone",
  "department",
  "team",
  "role",
  "status"
];

const DESCRIPTIVE_CODEBOOK = [
  {
    label: "Tool Friction",
    description:
      "The excerpt centers on disconnected systems, software, or tool-switching.",
    keywords: [
      "chat",
      "dashboard",
      "email",
      "platform",
      "software",
      "spreadsheet",
      "spreadsheets",
      "system",
      "systems",
      "tool",
      "tools"
    ]
  },
  {
    label: "Workflow Delays",
    description:
      "The excerpt focuses on delays, bottlenecks, approvals, or slow-moving processes.",
    keywords: [
      "approval",
      "approvals",
      "delay",
      "drag",
      "friction",
      "manual",
      "messy",
      "process",
      "repeat",
      "slow",
      "step",
      "steps",
      "workflow"
    ]
  },
  {
    label: "Ownership & Alignment",
    description:
      "The excerpt revolves around roles, clarity, alignment, and shared direction.",
    keywords: [
      "alignment",
      "clarity",
      "communication",
      "context",
      "handoff",
      "ownership",
      "priority",
      "priorities",
      "shared",
      "unclear"
    ]
  },
  {
    label: "Customer Responsiveness",
    description:
      "The excerpt is about meeting customer expectations, feedback, or external needs.",
    keywords: [
      "client",
      "customer",
      "customers",
      "feedback",
      "faster",
      "update",
      "updates",
      "user",
      "users"
    ]
  },
  {
    label: "Collaboration",
    description:
      "The excerpt describes teamwork, partnership, or support across people or groups.",
    keywords: [
      "collaborate",
      "collaboration",
      "help",
      "partner",
      "support",
      "team",
      "teams",
      "together"
    ]
  },
  {
    label: "Learning & Growth",
    description:
      "The excerpt points to growth, learning, motivation, or a sense of purpose.",
    keywords: [
      "care",
      "energy",
      "growth",
      "learn",
      "learning",
      "mission",
      "motivated",
      "purpose",
      "value"
    ]
  },
  {
    label: "Onboarding & Clarity",
    description:
      "The excerpt surfaces onboarding, role clarity, or how people get oriented.",
    keywords: [
      "guide",
      "guided",
      "join",
      "joined",
      "onboarding",
      "role",
      "roles",
      "start",
      "starting"
    ]
  },
  {
    label: "Urgency & Capacity",
    description:
      "The excerpt highlights pressure, urgency, or the strain of keeping up with demands.",
    keywords: [
      "burnout",
      "hard",
      "pressure",
      "rushed",
      "stress",
      "stressful",
      "urgent"
    ]
  }
];

const PROCESS_CODEBOOK = [
  {
    label: "switching between tools",
    keywords: ["switch", "tool", "tools", "spreadsheet", "spreadsheets", "email", "chat"]
  },
  {
    label: "coordinating handoffs",
    keywords: ["handoff", "handoffs", "between", "teams"]
  },
  {
    label: "waiting for approvals",
    keywords: ["approval", "approvals", "delay", "drag", "waiting"]
  },
  {
    label: "repeating manual steps",
    keywords: ["manual", "repeat", "repeating", "step", "steps"]
  },
  {
    label: "clarifying ownership",
    keywords: ["ownership", "clarity", "unclear", "role", "roles"]
  },
  {
    label: "aligning priorities",
    keywords: ["alignment", "priority", "priorities", "shared"]
  },
  {
    label: "responding to customers",
    keywords: ["customer", "customers", "feedback", "update", "updates", "user", "users"]
  },
  {
    label: "collaborating early",
    keywords: ["collaborate", "collaboration", "team", "teams", "support", "together"]
  },
  {
    label: "navigating onboarding",
    keywords: ["onboarding", "joined", "start", "starting"]
  },
  {
    label: "handling urgent work",
    keywords: ["urgent", "pressure", "stress", "stressful", "rushed"]
  },
  {
    label: "learning on the job",
    keywords: ["growth", "learn", "learning", "mission"]
  }
];

const EMOTION_CODEBOOK = [
  {
    label: "frustration",
    keywords: ["drag", "friction", "hard", "manual", "messy", "repeat", "rough", "slow"]
  },
  {
    label: "stress",
    keywords: ["burnout", "pressure", "stress", "stressful", "urgent"]
  },
  {
    label: "uncertainty",
    keywords: ["alignment", "clarity", "ownership", "priority", "priorities", "unclear"]
  },
  {
    label: "optimism",
    keywords: ["faster", "growth", "learn", "learning", "lighter", "progress", "strong"]
  },
  {
    label: "commitment",
    keywords: ["care", "love", "mission", "purpose", "value"]
  }
];

const SIGNAL_WORDS = new Set(
  [
    ...DESCRIPTIVE_CODEBOOK.flatMap((item) => item.keywords),
    ...PROCESS_CODEBOOK.flatMap((item) => item.keywords),
    ...EMOTION_CODEBOOK.flatMap((item) => item.keywords)
  ].map(normalizeWord)
);

const responseInput = document.querySelector("#response-input");
const analyzeButton = document.querySelector("#analyze-button");
const sampleButton = document.querySelector("#sample-button");
const uploadButton = document.querySelector("#upload-button");
const tableFileInput = document.querySelector("#table-file-input");
const clearButton = document.querySelector("#clear-button");
const copyButton = document.querySelector("#copy-button");
const importMeta = document.querySelector("#import-meta");
const statusText = document.querySelector("#status-text");
const engineBadge = document.querySelector("#engine-badge");
const engineDescription = document.querySelector("#engine-description");
const emptyState = document.querySelector("#empty-state");
const resultsPanel = document.querySelector("#results");
const resultsSource = document.querySelector("#results-source");
const responsesCount = document.querySelector("#responses-count");
const excerptsCount = document.querySelector("#excerpts-count");
const codesCount = document.querySelector("#codes-count");
const executiveSummary = document.querySelector("#executive-summary");
const methodGrid = document.querySelector("#method-grid");
const themesGrid = document.querySelector("#themes-grid");
const excerptList = document.querySelector("#excerpt-list");

let lastSummaryText = "";
const DEFAULT_IMPORT_META = importMeta.textContent.trim();
let aiStatus = {
  available: false,
  provider: "OpenAI",
  model: null
};

sampleButton.addEventListener("click", () => {
  responseInput.value = SAMPLE_INPUT;
  resetImportMeta();
  statusText.textContent =
    "Sample responses loaded. Run the coding pass to explore the first-cycle output.";
});

uploadButton.addEventListener("click", () => {
  tableFileInput.click();
});

tableFileInput.addEventListener("change", async (event) => {
  const [file] = Array.from(event.target.files || []);

  if (!file) {
    return;
  }

  try {
    await handleTableUpload(file);
  } finally {
    tableFileInput.value = "";
  }
});

clearButton.addEventListener("click", () => {
  responseInput.value = "";
  hideResults();
  resetImportMeta();
  statusText.textContent = "Workspace cleared.";
});

analyzeButton.addEventListener("click", async () => {
  try {
    await runCodingPass(responseInput.value, { sourceLabel: "editor" });
  } catch (error) {
    hideResults();
    statusText.textContent =
      error.message || "Something went wrong while running the coding pass.";
  }
});

copyButton.addEventListener("click", async () => {
  if (!lastSummaryText) {
    statusText.textContent = "Run the coding pass first so there is something to copy.";
    return;
  }

  try {
    await navigator.clipboard.writeText(lastSummaryText);
    statusText.textContent = "Summary copied to your clipboard.";
  } catch (error) {
    statusText.textContent =
      "Clipboard copy failed in this browser. You can still copy the summary manually.";
  }
});

if (typeof fetch === "function") {
  initializeApp();
} else {
  updateEngineNotice(aiStatus);
}

async function initializeApp() {
  aiStatus = await fetchAiStatus();
  updateEngineNotice(aiStatus);
}

async function fetchAiStatus() {
  try {
    const response = await fetch("./api/health");

    if (!response.ok) {
      throw new Error("Health route unavailable.");
    }

    const payload = await response.json();

    return {
      available: Boolean(payload.available),
      provider: payload.provider || "OpenAI",
      model: payload.model || null
    };
  } catch (error) {
    return {
      available: false,
      provider: "OpenAI",
      model: null
    };
  }
}

function updateEngineNotice(status) {
  engineBadge.className = "engine-badge";

  if (status.available) {
    engineBadge.classList.add("engine-badge-ready");
    engineBadge.textContent = `AI ready${status.model ? `: ${status.model}` : ""}`;
    engineDescription.textContent =
      "The app will use the AI-enhanced coding engine first and fall back to local heuristics if the API call fails.";
    return;
  }

  engineBadge.classList.add("engine-badge-local");
  engineBadge.textContent = "Local fallback mode";
  engineDescription.textContent =
    "Add OPENAI_API_KEY to a .env file or deployment environment to enable AI-backed coding. Until then, the in-browser heuristic coder still works.";
}

function resetImportMeta() {
  setImportMeta(DEFAULT_IMPORT_META);
}

function setImportMeta(message, isError = false) {
  importMeta.textContent = message;
  importMeta.classList.toggle("import-meta-error", isError);
}

async function handleTableUpload(file) {
  statusText.textContent = `Reading ${file.name}...`;

  try {
    const fileText = await readFileAsText(file);
    const prepared = prepareInputForAnalysis(fileText, {
      sourceName: file.name,
      preferTable: true
    });

    responseInput.value = prepared.rawInput;

    if (prepared.detectedTable) {
      setImportMeta(prepared.importMessage);
    } else {
      setImportMeta(
        `${file.name} loaded as raw text. If it already contains participant blocks, the coding pass will use it as-is.`
      );
    }

    await runCodingPass(prepared.rawInput, {
      skipPreparation: true,
      pendingStatus:
        prepared.pendingStatus || `Loaded ${file.name}. Running the coding pass...`
    });
  } catch (error) {
    hideResults();
    setImportMeta(error.message || DEFAULT_IMPORT_META, true);
    statusText.textContent =
      error.message || "The file could not be read for thematic analysis.";
  }
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));

    reader.readAsText(file);
  });
}

async function runCodingPass(rawInput, options = {}) {
  const trimmedInput = typeof rawInput === "string" ? rawInput.trim() : "";

  if (!trimmedInput) {
    statusText.textContent = "Add at least one response before running the coding pass.";
    hideResults();
    throw new Error("Add at least one response before running the coding pass.");
  }

  const prepared = options.skipPreparation
    ? {
        rawInput: trimmedInput,
        detectedTable: false,
        pendingStatus: options.pendingStatus || ""
      }
    : prepareInputForAnalysis(trimmedInput, options);

  if (prepared.detectedTable) {
    responseInput.value = prepared.rawInput;
    setImportMeta(prepared.importMessage);
  }

  analyzeButton.disabled = true;
  analyzeButton.textContent = "Coding...";

  try {
    if (prepared.pendingStatus) {
      statusText.textContent = prepared.pendingStatus;
    }

    const analysis = await runAnalysis(prepared.rawInput);

    if (!analysis.responses.length || !analysis.codedExcerpts.length) {
      statusText.textContent =
        "I could not detect enough response text to code. Try pasting fuller answers.";
      hideResults();
      return;
    }

    renderAnalysis(analysis);
    statusText.textContent =
      analysis.source === "ai"
        ? `AI coding complete for ${analysis.codedExcerpts.length} excerpt${analysis.codedExcerpts.length === 1 ? "" : "s"}.`
        : `Local coding complete for ${analysis.codedExcerpts.length} excerpt${analysis.codedExcerpts.length === 1 ? "" : "s"}.`;
  } finally {
    analyzeButton.disabled = false;
    analyzeButton.textContent = "Run Coding Pass";
  }
}

function prepareInputForAnalysis(rawInput, options = {}) {
  if (/\n\s*---+\s*\n/.test(rawInput)) {
    return {
      rawInput,
      detectedTable: false,
      pendingStatus: ""
    };
  }

  const parsedTable = tryParseResponseTable(rawInput, {
    preferTable: Boolean(options.preferTable)
  });

  if (!parsedTable) {
    return {
      rawInput,
      detectedTable: false,
      pendingStatus: ""
    };
  }

  const responseBlocks = buildResponseBlocksFromTable(parsedTable);

  if (!responseBlocks.length) {
    throw new Error("The table did not contain any filled response cells to analyze.");
  }

  const responseColumn = parsedTable.columns[parsedTable.responseColumnIndex];
  const labelColumn =
    parsedTable.labelColumnIndex > -1
      ? parsedTable.columns[parsedTable.labelColumnIndex]
      : null;
  const fileSource = options.sourceName ? ` from ${options.sourceName}` : "";
  const participantPhrase = `${responseBlocks.length} response${responseBlocks.length === 1 ? "" : "s"}`;

  return {
    rawInput: responseBlocks.join("\n---\n"),
    detectedTable: true,
    importMessage: `Detected ${participantPhrase}${fileSource}. Using "${responseColumn.raw}" as the response column${labelColumn ? ` and "${labelColumn.raw}" for participant labels` : ""}.`,
    pendingStatus: `Prepared ${participantPhrase}${fileSource}. Running the thematic coding pass...`,
    responseCount: responseBlocks.length
  };
}

function tryParseResponseTable(rawInput, options = {}) {
  const normalizedInput = normalizeLineEndings(rawInput).replace(/^\uFEFF/, "").trim();

  if (!normalizedInput || !normalizedInput.includes("\n")) {
    return null;
  }

  const delimiter = detectDelimiter(normalizedInput);

  if (!delimiter) {
    return null;
  }

  const parsedRows = parseDelimitedText(normalizedInput, delimiter)
    .map((row) => row.map(cleanCell))
    .filter((row) => row.some(Boolean));

  if (parsedRows.length < 2) {
    return null;
  }

  const hasHeaderRow = looksLikeHeaderRow(parsedRows[0]);
  const headerRow = hasHeaderRow
    ? parsedRows[0]
    : parsedRows[0].map((_, index) => `Column ${index + 1}`);
  const bodyRows = hasHeaderRow ? parsedRows.slice(1) : parsedRows;
  const columns = headerRow.map((rawHeader, index) => ({
    index,
    raw: cleanCell(rawHeader) || `Column ${index + 1}`,
    normalized: normalizeHeader(rawHeader) || `column ${index + 1}`,
    values: bodyRows.map((row) => cleanCell(row[index] || ""))
  }));

  if (!looksLikeTable(bodyRows, columns, options.preferTable)) {
    return null;
  }

  const responseColumnIndex = selectResponseColumn(columns);

  if (responseColumnIndex === -1) {
    return null;
  }

  return {
    delimiter,
    columns,
    rows: bodyRows,
    responseColumnIndex,
    labelColumnIndex: selectLabelColumn(columns, responseColumnIndex),
    contextColumnIndices: selectContextColumns(columns, responseColumnIndex)
  };
}

function normalizeLineEndings(text) {
  return String(text).replace(/\r\n?/g, "\n");
}

function detectDelimiter(text) {
  const lines = normalizeLineEndings(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6);
  const candidates = ["\t", ",", ";", "|"];

  let bestMatch = null;

  candidates.forEach((delimiter) => {
    const counts = lines.map((line) => countDelimiter(line, delimiter));
    const linesWithDelimiter = counts.filter((count) => count > 0).length;

    if (linesWithDelimiter < 2) {
      return;
    }

    const nonZeroCounts = counts.filter((count) => count > 0);
    const minCount = Math.min(...nonZeroCounts);
    const maxCount = Math.max(...nonZeroCounts);

    if (maxCount - minCount > 2 || maxCount === 0) {
      return;
    }

    const score = linesWithDelimiter * 10 + maxCount;

    if (!bestMatch || score > bestMatch.score) {
      bestMatch = {
        delimiter,
        score
      };
    }
  });

  return bestMatch ? bestMatch.delimiter : null;
}

function countDelimiter(line, delimiter) {
  let count = 0;
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }

      continue;
    }

    if (!inQuotes && char === delimiter) {
      count += 1;
    }
  }

  return count;
}

function parseDelimitedText(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (char === '"') {
      if (inQuotes && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }

      continue;
    }

    if (!inQuotes && char === delimiter) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (!inQuotes && char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  rows.push(row);

  return rows;
}

function looksLikeHeaderRow(row) {
  if (!row.length || row.length === 1) {
    return false;
  }

  const normalized = row.map((cell) => normalizeHeader(cell));
  const hintMatches = normalized.filter(
    (cell) =>
      headerHasHint(cell, RESPONSE_COLUMN_HINTS) ||
      headerHasHint(cell, LABEL_COLUMN_HINTS) ||
      headerHasHint(cell, CONTEXT_COLUMN_HINTS) ||
      headerHasHint(cell, METADATA_COLUMN_HINTS)
  ).length;
  const compactCells = row.filter((cell) => cleanCell(cell).length <= 40).length;
  const sentenceLikeCells = row.filter((cell) => /[.!?]/.test(cell)).length;

  return (
    hintMatches > 0 ||
    (compactCells === row.length && sentenceLikeCells === 0 && averageWordCount(row) <= 3)
  );
}

function looksLikeTable(rows, columns, preferTable) {
  if (columns.length < 2 || !rows.length) {
    return false;
  }

  const sampleRows = rows.slice(0, Math.min(rows.length, 5));
  const consistentRows = sampleRows.filter((row) => {
    const nonEmptyCount = row.filter((cell) => cleanCell(cell)).length;
    return nonEmptyCount >= Math.max(2, columns.length - 1);
  }).length;
  const headerSignals = columns.filter(
    (column) =>
      headerHasHint(column.normalized, RESPONSE_COLUMN_HINTS) ||
      headerHasHint(column.normalized, LABEL_COLUMN_HINTS) ||
      headerHasHint(column.normalized, CONTEXT_COLUMN_HINTS)
  ).length;

  if (headerSignals > 0 && consistentRows >= 1) {
    return true;
  }

  return preferTable && consistentRows >= Math.max(1, sampleRows.length - 1);
}

function selectResponseColumn(columns) {
  let bestIndex = -1;
  let bestScore = 0;

  columns.forEach((column, index) => {
    const score = scoreResponseColumn(column);

    if (score > bestScore) {
      bestIndex = index;
      bestScore = score;
    }
  });

  return bestScore >= 5 ? bestIndex : -1;
}

function scoreResponseColumn(column) {
  const filledValues = column.values.filter(Boolean);

  if (!filledValues.length) {
    return 0;
  }

  const averageWords = averageWordCount(filledValues);
  const averageLength = averageCharacterCount(filledValues);
  const longTextRatio =
    filledValues.filter((value) => countWords(value) >= 5 || value.length >= 30).length /
    filledValues.length;
  const sentenceRatio =
    filledValues.filter((value) => /[.!?]/.test(value) || countWords(value) >= 8).length /
    filledValues.length;
  let score = 0;

  if (headerHasHint(column.normalized, RESPONSE_COLUMN_HINTS)) {
    score += 10;
  }

  if (headerHasHint(column.normalized, CONTEXT_COLUMN_HINTS)) {
    score += 2;
  }

  if (headerHasHint(column.normalized, LABEL_COLUMN_HINTS)) {
    score -= 6;
  }

  if (headerHasHint(column.normalized, METADATA_COLUMN_HINTS)) {
    score -= 4;
  }

  if (averageWords >= 4) {
    score += 4;
  }

  if (averageWords >= 8) {
    score += 2;
  }

  if (averageLength >= 30) {
    score += 2;
  }

  if (longTextRatio >= 0.5) {
    score += 3;
  }

  if (sentenceRatio >= 0.5) {
    score += 2;
  }

  if (averageWords <= 2) {
    score -= 4;
  }

  if (averageLength <= 16) {
    score -= 2;
  }

  if (filledValues.every((value) => /^[A-Za-z0-9_-]+$/.test(value) && value.length <= 12)) {
    score -= 5;
  }

  return score;
}

function selectLabelColumn(columns, responseColumnIndex) {
  let bestIndex = -1;
  let bestScore = 0;

  columns.forEach((column, index) => {
    if (index === responseColumnIndex) {
      return;
    }

    const score = scoreLabelColumn(column);

    if (score > bestScore) {
      bestIndex = index;
      bestScore = score;
    }
  });

  return bestScore >= 5 ? bestIndex : -1;
}

function scoreLabelColumn(column) {
  const filledValues = column.values.filter(Boolean);

  if (!filledValues.length) {
    return 0;
  }

  const averageWords = averageWordCount(filledValues);
  const averageLength = averageCharacterCount(filledValues);
  const uniqueRatio = uniqueValues(filledValues).length / filledValues.length;
  let score = 0;

  if (headerHasHint(column.normalized, LABEL_COLUMN_HINTS)) {
    score += 10;
  }

  if (headerHasHint(column.normalized, RESPONSE_COLUMN_HINTS)) {
    score -= 5;
  }

  if (averageWords <= 3) {
    score += 2;
  }

  if (averageLength <= 24) {
    score += 2;
  }

  if (uniqueRatio >= 0.7) {
    score += 1;
  }

  if (averageWords >= 6 || averageLength >= 40) {
    score -= 4;
  }

  return score;
}

function selectContextColumns(columns, responseColumnIndex) {
  return columns
    .filter(
      (column) =>
        column.index !== responseColumnIndex &&
        headerHasHint(column.normalized, CONTEXT_COLUMN_HINTS)
    )
    .map((column) => column.index)
    .slice(0, 2);
}

function buildResponseBlocksFromTable(tableData) {
  let participantNumber = 0;

  return tableData.rows
    .map((row, rowIndex) => {
      const responseText = normalizeResponseText(row[tableData.responseColumnIndex] || "");

      if (!responseText) {
        return null;
      }

      participantNumber += 1;

      const label = buildParticipantLabel(
        row,
        rowIndex,
        tableData.labelColumnIndex,
        participantNumber
      );
      const contextPrefix = buildContextPrefix(
        row,
        tableData.contextColumnIndices,
        tableData.columns
      );

      return `${label}: ${contextPrefix}${responseText}`.trim();
    })
    .filter(Boolean);
}

function buildParticipantLabel(row, rowIndex, labelColumnIndex, participantNumber) {
  if (labelColumnIndex > -1) {
    const labelValue = cleanCell(row[labelColumnIndex] || "");

    if (labelValue && (labelValue.length <= 40 || countWords(labelValue) <= 5)) {
      return labelValue;
    }
  }

  return `Participant ${participantNumber || rowIndex + 1}`;
}

function buildContextPrefix(row, contextColumnIndices, columns) {
  const contextParts = contextColumnIndices
    .map((columnIndex) => {
      const value = cleanCell(row[columnIndex] || "");

      if (!value) {
        return null;
      }

      return `${prettifyHeader(columns[columnIndex].raw)}: ${truncate(value, 80)}`;
    })
    .filter(Boolean);

  return contextParts.length ? `[${contextParts.join(" | ")}] ` : "";
}

function normalizeResponseText(text) {
  return cleanCell(text).replace(/\s+/g, " ").trim();
}

function cleanCell(value) {
  return String(value || "")
    .replace(/\uFEFF/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeHeader(value) {
  return cleanCell(value)
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function headerHasHint(header, hints) {
  return hints.some((hint) => header === hint || header.includes(hint));
}

function averageWordCount(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + countWords(value), 0) / values.length;
}

function averageCharacterCount(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + cleanCell(value).length, 0) / values.length;
}

function countWords(text) {
  const words = cleanCell(text).match(/[A-Za-z0-9']+/g) || [];
  return words.length;
}

function prettifyHeader(value) {
  return cleanCell(value)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

async function runAnalysis(rawInput) {
  if (aiStatus.available) {
    try {
      statusText.textContent = "Using the AI-enhanced coding engine...";
      const response = await fetch("./api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ rawInput })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "AI analysis failed.");
      }

      const analysis = await response.json();
      return normalizeRemoteAnalysis(analysis);
    } catch (error) {
      statusText.textContent =
        "AI analysis was unavailable, so the app switched to the local coding engine.";
    }
  }

  const analysis = analyzeResponses(rawInput);
  analysis.source = "local";
  analysis.engine = {
    mode: "Local heuristic",
    detail: "Browser-based fallback"
  };
  return analysis;
}

function normalizeRemoteAnalysis(analysis) {
  return {
    source: analysis.source || "ai",
    engine:
      analysis.engine || {
        mode: "AI-enhanced",
        detail: "OpenAI"
      },
    responses: Array.isArray(analysis.responses) ? analysis.responses : [],
    codedExcerpts: Array.isArray(analysis.codedExcerpts)
      ? analysis.codedExcerpts
      : [],
    methodSummary: Array.isArray(analysis.methodSummary)
      ? analysis.methodSummary
      : [],
    themes: Array.isArray(analysis.themes) ? analysis.themes : [],
    summaryPoints: Array.isArray(analysis.summaryPoints)
      ? analysis.summaryPoints
      : [],
    totalCodes: Number.isFinite(analysis.totalCodes) ? analysis.totalCodes : 0
  };
}

function analyzeResponses(rawInput) {
  const responseBlocks = splitResponseBlocks(rawInput);

  const responses = responseBlocks.map((block, index) => {
    const parsed = parseResponseBlock(block, index);

    return {
      id: index + 1,
      label: parsed.label || `Participant ${index + 1}`,
      text: parsed.text
    };
  });

  let excerptId = 1;

  const codedExcerpts = responses.flatMap((response) =>
    splitExcerpts(response.text).map((excerptText) =>
      codeExcerpt({
        id: excerptId++,
        responseId: response.id,
        responseLabel: response.label,
        text: excerptText
      })
    )
  );

  const methodSummary = buildMethodSummary(codedExcerpts);
  const themes = synthesizeThemes(codedExcerpts);
  const totalCodes = codedExcerpts.reduce((sum, excerpt) => {
    return (
      sum +
      1 +
      excerpt.codes.process.length +
      1 +
      (excerpt.codes.emotion ? 1 : 0)
    );
  }, 0);

  const summaryPoints = buildExecutiveSummary({
    responses,
    codedExcerpts,
    methodSummary,
    themes,
    totalCodes
  });

  return {
    source: "local",
    engine: {
      mode: "Local heuristic",
      detail: "Browser-based fallback"
    },
    responses,
    codedExcerpts,
    methodSummary,
    themes,
    summaryPoints,
    totalCodes
  };
}

function splitResponseBlocks(rawInput) {
  if (/\n\s*---+\s*\n/.test(rawInput)) {
    return rawInput
      .split(/\n\s*---+\s*\n/g)
      .map((block) => block.trim())
      .filter(Boolean);
  }

  const paragraphBlocks = rawInput
    .split(/\n\s*\n+/g)
    .map((block) => block.trim())
    .filter(Boolean);

  if (paragraphBlocks.length > 1) {
    return paragraphBlocks;
  }

  return [rawInput.trim()].filter(Boolean);
}

function parseResponseBlock(block, index) {
  const labelMatch = block.match(/^([^:\n]{2,40}):\s*(.+)$/s);
  const looksLikeLabel =
    labelMatch &&
    /^(participant(?:\s+\d+)?|respondent(?:\s+\d+)?|interviewee(?:\s+\d+)?|user(?:\s+\d+)?|customer(?:\s+[a-z0-9]+)?|stakeholder(?:\s+[a-z0-9]+)?|employee(?:\s+\d+)?|manager(?:\s+[a-z0-9]+)?|leader(?:\s+[a-z0-9]+)?|person(?:\s+\d+)?|p\d+|r\d+|[A-Z][a-z]+(?:\s[A-Z][a-z]+){0,2}|\d+)$/iu.test(
      labelMatch[1].trim()
    );

  if (!looksLikeLabel) {
    return {
      label: `Participant ${index + 1}`,
      text: block.replace(/\s+/g, " ").trim()
    };
  }

  return {
    label: labelMatch[1].trim(),
    text: labelMatch[2].replace(/\s+/g, " ").trim()
  };
}

function splitExcerpts(text) {
  const firstPass = text
    .split(/(?<=[.!?;])\s+/)
    .map((excerpt) => excerpt.trim())
    .filter(Boolean);

  return firstPass.length ? firstPass : [text.trim()].filter(Boolean);
}

function codeExcerpt(excerpt) {
  const tokens = tokenize(excerpt.text);
  const descriptive = assignDescriptiveCode(tokens);
  const process = assignProcessCodes(tokens, excerpt.text);
  const inVivo = extractInVivoCode(excerpt.text);
  const emotion = assignEmotionCode(tokens);

  return {
    ...excerpt,
    tokens,
    codes: {
      descriptive,
      process,
      inVivo,
      emotion
    }
  };
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .map(normalizeWord)
    .filter((token) => token && !STOP_WORDS.has(token) && token.length > 2);
}

function normalizeWord(word) {
  return word
    .replace(/^'+|'+$/g, "")
    .replace(/ing$/i, "")
    .replace(/ed$/i, "")
    .replace(/ies$/i, "y")
    .replace(/s$/i, "");
}

function assignDescriptiveCode(tokens) {
  const matches = scoreCodebook(tokens, DESCRIPTIVE_CODEBOOK);

  if (matches[0] && matches[0].score > 0) {
    return {
      label: matches[0].item.label,
      description: matches[0].item.description
    };
  }

  const fallbackWords = selectFallbackTerms(tokens);
  const fallbackLabel = fallbackWords.length
    ? fallbackWords.map(toTitleCase).join(" / ")
    : "General Experience";

  return {
    label: fallbackLabel,
    description: "This excerpt does not strongly match a predefined topic, so the code uses its most salient terms."
  };
}

function assignProcessCodes(tokens, text) {
  const matches = scoreCodebook(tokens, PROCESS_CODEBOOK)
    .filter((item) => item.score > 0)
    .slice(0, 3);

  if (!matches.length) {
    return [];
  }

  const topScore = matches[0].score;

  return matches
    .filter((item) => item.score === topScore || item.score > 1)
    .map((item) => item.item.label)
    .slice(0, 2);
}

function assignEmotionCode(tokens) {
  const matches = scoreCodebook(tokens, EMOTION_CODEBOOK);

  if (matches[0] && matches[0].score > 0) {
    return matches[0].item.label;
  }

  return null;
}

function scoreCodebook(tokens, codebook) {
  return codebook
    .map((item) => {
      const normalizedKeywords = uniqueValues(item.keywords.map(normalizeWord));
      const score = normalizedKeywords.reduce((sum, keyword) => {
        return sum + (tokens.includes(normalizeWord(keyword)) ? 1 : 0);
      }, 0);

      return {
        item,
        score
      };
    })
    .sort((left, right) => right.score - left.score || left.item.label.localeCompare(right.item.label));
}

function extractGerundPhrases(text) {
  const words = text.match(/[A-Za-z0-9']+/g) || [];
  const phrases = [];

  words.forEach((word, index) => {
    if (!/ing$/i.test(word) || word.length < 5) {
      return;
    }

    const phraseWords = words.slice(index, Math.min(index + 4, words.length));
    const cleaned = trimPhraseEdges(phraseWords.join(" "));

    if (cleaned.split(/\s+/).length <= 5) {
      phrases.push(cleaned.toLowerCase());
    }
  });

  return uniqueValues(phrases);
}

function extractInVivoCode(text) {
  const quotedMatch = text.match(/[“"]([^”"]{3,90})[”"]/);

  if (quotedMatch) {
    return quotedMatch[1].trim();
  }

  const fragments = text
    .split(/,|;|\sbut\s|\sbecause\s|\swhen\s|\sthough\s/gi)
    .map((fragment) => fragment.trim())
    .filter(Boolean);

  let bestSpan = trimPhraseEdges(text);
  let bestScore = -1;

  fragments.forEach((fragment) => {
    const words = fragment.match(/[A-Za-z0-9']+/g) || [];

    if (!words.length) {
      return;
    }

    for (let start = 0; start < words.length; start += 1) {
      for (let length = 1; length <= 6 && start + length <= words.length; length += 1) {
        const spanWords = words.slice(start, start + length);
        const normalized = spanWords.map((word) => normalizeWord(word.toLowerCase()));
        const meaningful = normalized.filter(
          (token) => token && !STOP_WORDS.has(token) && !LOW_SIGNAL_WORDS.has(token)
        );

        if (!meaningful.length) {
          continue;
        }

        const signalScore = meaningful.reduce(
          (sum, token) => sum + (SIGNAL_WORDS.has(token) ? 3 : 1),
          0
        );
        const lengthPenalty = Math.abs(length - 3) * 0.35;
        const score = signalScore - lengthPenalty;

        if (score > bestScore) {
          bestScore = score;
          bestSpan = spanWords.join(" ");
        }
      }
    }
  });

  return trimPhraseEdges(bestSpan);
}

function trimPhraseEdges(text) {
  return text
    .replace(/^[^A-Za-z0-9']+/g, "")
    .replace(/[^A-Za-z0-9']+$/g, "")
    .replace(/^(and|but|or|the|a|an|to|i|we|my|our|it|this|that|there|time)\s+/i, "")
    .replace(/\s+(and|but|or|the|a|an|to)$/i, "")
    .trim();
}

function selectFallbackTerms(tokens) {
  return uniqueValues(
    tokens.filter(
      (token) =>
        !STOP_WORDS.has(token) && !LOW_SIGNAL_WORDS.has(token) && token.length >= 4
    )
  ).slice(0, 2);
}

function buildMethodSummary(codedExcerpts) {
  const descriptiveLabels = codedExcerpts.map((excerpt) => excerpt.codes.descriptive.label);
  const processLabels = codedExcerpts.flatMap((excerpt) => excerpt.codes.process);
  const inVivoLabels = codedExcerpts.map((excerpt) => excerpt.codes.inVivo);
  const emotionLabels = codedExcerpts
    .map((excerpt) => excerpt.codes.emotion)
    .filter(Boolean);

  return METHOD_DEFINITIONS.map((definition) => {
    if (definition.id === "descriptive") {
      return {
        ...definition,
        count: codedExcerpts.length,
        examples: countTopValues(descriptiveLabels, 4)
      };
    }

    if (definition.id === "process") {
      return {
        ...definition,
        count: codedExcerpts.filter((excerpt) => excerpt.codes.process.length).length,
        examples: countTopValues(processLabels, 4)
      };
    }

    if (definition.id === "in-vivo") {
      return {
        ...definition,
        count: codedExcerpts.length,
        examples: countTopValues(inVivoLabels, 4)
      };
    }

    return {
      ...definition,
      count: emotionLabels.length,
      examples: countTopValues(emotionLabels, 4)
    };
  });
}

function synthesizeThemes(codedExcerpts) {
  const groups = new Map();

  codedExcerpts.forEach((excerpt) => {
    const key = excerpt.codes.descriptive.label;

    if (!groups.has(key)) {
      groups.set(key, {
        label: key,
        description: excerpt.codes.descriptive.description,
        responseIds: new Set(),
        excerpts: [],
        processCounts: new Map(),
        emotionCounts: new Map(),
        inVivoCounts: new Map()
      });
    }

    const theme = groups.get(key);
    theme.responseIds.add(excerpt.responseId);
    theme.excerpts.push(excerpt);

    excerpt.codes.process.forEach((label) => {
      theme.processCounts.set(label, (theme.processCounts.get(label) || 0) + 1);
    });

    if (excerpt.codes.emotion) {
      theme.emotionCounts.set(
        excerpt.codes.emotion,
        (theme.emotionCounts.get(excerpt.codes.emotion) || 0) + 1
      );
    }

    theme.inVivoCounts.set(
      excerpt.codes.inVivo,
      (theme.inVivoCounts.get(excerpt.codes.inVivo) || 0) + 1
    );
  });

  return Array.from(groups.values())
    .map((theme) => {
      const topProcesses = sortCountMap(theme.processCounts).slice(0, 3);
      const topEmotions = sortCountMap(theme.emotionCounts).slice(0, 2);
      const topPhrases = sortCountMap(theme.inVivoCounts).slice(0, 3);

      return {
        label: theme.label,
        description: theme.description,
        excerptCount: theme.excerpts.length,
        responseCount: theme.responseIds.size,
        topProcesses,
        topEmotions,
        topPhrases,
        summary: buildThemeSummary(theme.label, topProcesses, topEmotions, topPhrases)
      };
    })
    .sort((left, right) => right.excerptCount - left.excerptCount || left.label.localeCompare(right.label))
    .slice(0, 6);
}

function buildThemeSummary(label, topProcesses, topEmotions, topPhrases) {
  const processText = topProcesses.length
    ? `It most often appears through ${joinLabels(topProcesses.map((item) => item.label))}.`
    : "It is present as a topical concern even when the action is less explicit.";

  const emotionText = topEmotions.length
    ? `The dominant emotion signal is ${joinLabels(topEmotions.map((item) => item.label))}.`
    : "No single emotion dominates the coded excerpts.";

  const phraseText = topPhrases.length
    ? `Representative participant wording includes "${topPhrases[0].label}"${topPhrases[1] ? ` and "${topPhrases[1].label}"` : ""}.`
    : "";

  return `${label} emerges as a synthesized theme. ${processText} ${emotionText} ${phraseText}`.trim();
}

function buildExecutiveSummary({ responses, codedExcerpts, methodSummary, themes, totalCodes }) {
  const topTheme = themes[0];
  const topProcessMethod = methodSummary.find((item) => item.id === "process");
  const topEmotionMethod = methodSummary.find((item) => item.id === "emotion");

  const simultaneousCount = codedExcerpts.filter(
    (excerpt) => excerpt.codes.process.length || excerpt.codes.emotion
  ).length;

  const summary = [
    `The first-cycle pass coded ${codedExcerpts.length} excerpt${codedExcerpts.length === 1 ? "" : "s"} across ${responses.length} response${responses.length === 1 ? "" : "s"}, applying ${totalCodes} total codes and allowing multiple code types to sit on the same excerpt.`,
    topTheme
      ? `${topTheme.label} is the strongest synthesized theme, spanning ${topTheme.responseCount} response${topTheme.responseCount === 1 ? "" : "s"} and ${topTheme.excerptCount} coded excerpt${topTheme.excerptCount === 1 ? "" : "s"}.`
      : "No strong synthesized theme emerged yet, so adding more excerpts should sharpen the analysis.",
    topProcessMethod && topProcessMethod.examples.length
      ? `Process coding is most visible in ${joinLabels(
          topProcessMethod.examples.slice(0, 3).map((item) => item.label)
        )}, while emotion coding points most strongly to ${topEmotionMethod && topEmotionMethod.examples.length ? joinLabels(topEmotionMethod.examples.slice(0, 2).map((item) => item.label)) : "a mixed emotional landscape"}.`
      : `The coding pass found fewer explicit action labels, but ${simultaneousCount} excerpt${simultaneousCount === 1 ? "" : "s"} still carried simultaneous process and emotion signals.`
  ];

  return summary;
}

function countTopValues(values, limit) {
  const counts = new Map();

  values.forEach((value) => {
    if (!value) {
      return;
    }

    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return sortCountMap(counts).slice(0, limit);
}

function sortCountMap(countMap) {
  return Array.from(countMap.entries())
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .map(([label, count]) => ({ label, count }));
}

function joinLabels(labels) {
  if (!labels.length) {
    return "";
  }

  if (labels.length === 1) {
    return labels[0];
  }

  if (labels.length === 2) {
    return `${labels[0]} and ${labels[1]}`;
  }

  return `${labels.slice(0, -1).join(", ")}, and ${labels.at(-1)}`;
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function toTitleCase(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function truncate(text, limit) {
  if (text.length <= limit) {
    return text;
  }

  return `${text.slice(0, limit - 1).trimEnd()}...`;
}

function renderAnalysis(analysis) {
  emptyState.classList.add("hidden");
  resultsPanel.classList.remove("hidden");

  responsesCount.textContent = analysis.responses.length;
  excerptsCount.textContent = analysis.codedExcerpts.length;
  codesCount.textContent = analysis.totalCodes;
  resultsSource.textContent = analysis.engine?.detail
    ? `Coding engine: ${analysis.engine.detail}`
    : "Coding engine: local heuristic";

  executiveSummary.innerHTML = "";
  analysis.summaryPoints.forEach((point) => {
    const item = document.createElement("p");
    item.className = "summary-point";
    item.textContent = point;
    executiveSummary.appendChild(item);
  });

  methodGrid.innerHTML = "";
  analysis.methodSummary.forEach((method) => {
    const card = document.createElement("article");
    card.className = "method-card";
    card.innerHTML = `
      <p class="theme-meta">Applied to ${method.count} excerpt${method.count === 1 ? "" : "s"}</p>
      <h4>${method.label}</h4>
      <p class="theme-description">${method.description}</p>
      <div class="theme-chip-row">
        ${
          method.examples.length
            ? method.examples
                .map(
                  (item) =>
                    `<span class="theme-chip">${escapeHtml(item.label)}${method.id === "in-vivo" ? "" : ` (${item.count})`}</span>`
                )
                .join("")
            : `<span class="theme-chip">No strong examples yet</span>`
        }
      </div>
    `;
    methodGrid.appendChild(card);
  });

  themesGrid.innerHTML = "";
  if (!analysis.themes.length) {
    themesGrid.innerHTML =
      '<p class="summary-point">No strong shared theme appeared yet. Add more responses for a richer coding synthesis.</p>';
  } else {
    analysis.themes.forEach((theme) => {
      const card = document.createElement("article");
      card.className = "theme-card";
      card.innerHTML = `
        <div class="theme-header">
          <div>
            <p class="theme-meta">Across ${theme.responseCount} participant${theme.responseCount === 1 ? "" : "s"}</p>
            <h4>${escapeHtml(theme.label)}</h4>
          </div>
          <div class="theme-score">${theme.excerptCount}</div>
        </div>
        <p class="theme-description">${escapeHtml(theme.summary)}</p>
        <div class="code-pill-row">
          ${theme.topProcesses
            .map(
              (item) =>
                `<span class="code-pill pill-process">${escapeHtml(item.label)} (${item.count})</span>`
            )
            .join("")}
          ${theme.topEmotions
            .map(
              (item) =>
                `<span class="code-pill pill-emotion">${escapeHtml(item.label)} (${item.count})</span>`
            )
            .join("")}
        </div>
        <ul class="quote-list">
          ${theme.topPhrases
            .map(
              (item) =>
                `<li><strong>In Vivo:</strong> "${escapeHtml(item.label)}"</li>`
            )
            .join("")}
        </ul>
      `;
      themesGrid.appendChild(card);
    });
  }

  excerptList.innerHTML = "";
  analysis.codedExcerpts.forEach((excerpt) => {
    const card = document.createElement("article");
    card.className = "excerpt-card";
    card.innerHTML = `
      <div class="excerpt-header">
        <div>
          <p class="participant-label">Excerpt ${excerpt.id}</p>
          <h4>${escapeHtml(excerpt.responseLabel)}</h4>
        </div>
      </div>
      <p class="excerpt-text">"${escapeHtml(excerpt.text)}"</p>
      ${excerpt.memo ? `<p class="excerpt-memo">${escapeHtml(excerpt.memo)}</p>` : ""}
      <div class="code-stack">
        <div class="code-line">
          <span class="code-label">Descriptive</span>
          <div class="code-pill-row">
            <span class="code-pill pill-descriptive">${escapeHtml(
              excerpt.codes.descriptive.label
            )}</span>
          </div>
        </div>
        <div class="code-line">
          <span class="code-label">Process</span>
          <div class="code-pill-row">
            ${
              excerpt.codes.process.length
                ? excerpt.codes.process
                    .map(
                      (label) =>
                        `<span class="code-pill pill-process">${escapeHtml(label)}</span>`
                    )
                    .join("")
                : '<span class="code-pill pill-muted">No strong process signal</span>'
            }
          </div>
        </div>
        <div class="code-line">
          <span class="code-label">In Vivo</span>
          <div class="code-pill-row">
            <span class="code-pill pill-invivo">"${escapeHtml(excerpt.codes.inVivo)}"</span>
          </div>
        </div>
        <div class="code-line">
          <span class="code-label">Emotion</span>
          <div class="code-pill-row">
            ${
              excerpt.codes.emotion
                ? `<span class="code-pill pill-emotion">${escapeHtml(excerpt.codes.emotion)}</span>`
                : '<span class="code-pill pill-muted">No explicit emotion signaled</span>'
            }
          </div>
        </div>
      </div>
    `;
    excerptList.appendChild(card);
  });

  lastSummaryText = buildCopySummary(analysis);
}

function hideResults() {
  emptyState.classList.remove("hidden");
  resultsPanel.classList.add("hidden");
  resultsSource.textContent = "Results will show which coding engine produced them.";
  lastSummaryText = "";
}

function buildCopySummary(analysis) {
  const lines = [
    "First-Cycle Coding Summary",
    "",
    `Engine: ${analysis.engine?.detail || "Local heuristic"}`,
    `Responses analyzed: ${analysis.responses.length}`,
    `Excerpts coded: ${analysis.codedExcerpts.length}`,
    `Total codes applied: ${analysis.totalCodes}`,
    "",
    "Executive summary:"
  ];

  analysis.summaryPoints.forEach((point) => {
    lines.push(`- ${point}`);
  });

  lines.push("", "Coding methods:");
  analysis.methodSummary.forEach((method) => {
    const examples = method.examples.length
      ? method.examples
          .map((item) => (method.id === "in-vivo" ? `"${item.label}"` : item.label))
          .join(", ")
      : "No strong examples yet";

    lines.push(`- ${method.label}: ${examples}`);
  });

  if (analysis.themes.length) {
    lines.push("", "Theme synthesis:");
    analysis.themes.forEach((theme) => {
      lines.push(
        `- ${theme.label} (${theme.excerptCount} excerpts, ${theme.responseCount} responses): ${theme.summary}`
      );
    });
  }

  return lines.join("\n");
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
