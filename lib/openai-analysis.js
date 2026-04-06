const path = require("path");
const { loadEnvFile } = require("./env");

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

const ANALYSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary_points: {
      type: "array",
      items: { type: "string" }
    },
    coded_excerpts: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          excerpt_id: { type: "integer" },
          descriptive_code: { type: "string" },
          process_codes: {
            type: "array",
            items: { type: "string" }
          },
          in_vivo_code: { type: "string" },
          emotion_code: {
            anyOf: [{ type: "string" }, { type: "null" }]
          },
          memo: { type: "string" }
        },
        required: [
          "excerpt_id",
          "descriptive_code",
          "process_codes",
          "in_vivo_code",
          "emotion_code",
          "memo"
        ]
      }
    },
    themes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          excerpt_ids: {
            type: "array",
            items: { type: "integer" }
          }
        },
        required: ["title", "summary", "excerpt_ids"]
      }
    }
  },
  required: ["summary_points", "coded_excerpts", "themes"]
};

const SYSTEM_PROMPT = `You are a qualitative research assistant performing a first-cycle coding pass inspired by Saldana's coding workflow.

Only use these four coding methods:
1. Descriptive coding: assign exactly one concise topic code per excerpt.
2. Process coding: assign zero, one, or two gerund-based action codes per excerpt.
3. In Vivo coding: assign exactly one short phrase taken directly or very closely from the participant's own words.
4. Emotion coding: assign zero or one concise feeling/affect label when an emotion is clearly signaled.

Rules:
- Ground every code only in the excerpt text.
- Do not invent evidence or over-interpret beyond the excerpt.
- Process codes must read like gerunds or action phrases ending in -ing when appropriate.
- In Vivo codes should preserve participant phrasing and usually be between 2 and 8 words.
- Multiple code types may apply to the same excerpt.
- Code every excerpt exactly once in coded_excerpts.
- Write concise memos explaining why the code set fits the excerpt.
- Synthesize 3 to 6 themes across the full set using the coded excerpts.
- Theme titles should be concise and research-usable, not generic.
- Use the excerpt_id values exactly as provided.`;

loadEnvFile(path.resolve(__dirname, ".."));

function getAiStatus() {
  return {
    available: Boolean(process.env.OPENAI_API_KEY),
    provider: "OpenAI",
    model: process.env.OPENAI_MODEL || "gpt-5-mini",
    reasoningEffort: process.env.OPENAI_REASONING_EFFORT || "low"
  };
}

async function analyzeInterviewWithAI(rawInput) {
  const config = getAiStatus();

  if (!config.available) {
    const error = new Error("OPENAI_API_KEY is not configured.");
    error.statusCode = 503;
    throw error;
  }

  const parsedInterview = parseInterview(rawInput);

  if (!parsedInterview.excerpts.length) {
    const error = new Error("No excerpts were found in the submitted responses.");
    error.statusCode = 400;
    throw error;
  }

  const payload = {
    model: config.model,
    instructions: SYSTEM_PROMPT,
    input: buildUserInput(parsedInterview),
    max_output_tokens: 5000,
    text: {
      format: {
        type: "json_schema",
        name: "qualitative_coding_result",
        strict: true,
        schema: ANALYSIS_SCHEMA
      }
    }
  };

  if (supportsReasoning(config.model)) {
    payload.reasoning = {
      effort: config.reasoningEffort
    };
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const responseJson = await response.json();

  if (!response.ok) {
    const error = new Error(
      responseJson?.error?.message || "OpenAI request failed."
    );
    error.statusCode = response.status;
    throw error;
  }

  const modelResult = extractStructuredOutput(responseJson);
  return normalizeAiAnalysis(parsedInterview, modelResult, config);
}

function supportsReasoning(model) {
  return /^gpt-5/i.test(model) || /^o[1-9]/i.test(model);
}

function buildUserInput(parsedInterview) {
  const responseBlock = parsedInterview.responses
    .map((response) => `Response ${response.id} | ${response.label}\n${response.text}`)
    .join("\n\n");

  const excerptBlock = parsedInterview.excerpts
    .map(
      (excerpt) =>
        `Excerpt ${excerpt.id} | Response ${excerpt.responseId} | ${excerpt.responseLabel}\n${excerpt.text}`
    )
    .join("\n\n");

  return [
    {
      role: "user",
      content: [
        {
          type: "input_text",
          text:
            "Code the following interview material and return the structured schema only.\n\n" +
            "Responses:\n" +
            responseBlock +
            "\n\nExcerpts to code:\n" +
            excerptBlock
        }
      ]
    }
  ];
}

function extractStructuredOutput(responseJson) {
  if (responseJson.output_parsed) {
    return responseJson.output_parsed;
  }

  if (typeof responseJson.output_text === "string" && responseJson.output_text.trim()) {
    return JSON.parse(responseJson.output_text);
  }

  const outputItems = Array.isArray(responseJson.output) ? responseJson.output : [];

  for (const item of outputItems) {
    if (item.type !== "message" || !Array.isArray(item.content)) {
      continue;
    }

    for (const content of item.content) {
      if (content.type === "refusal") {
        const error = new Error(content.refusal || "The model refused the request.");
        error.statusCode = 502;
        throw error;
      }

      if (content.type === "output_text" && typeof content.text === "string") {
        return JSON.parse(content.text);
      }
    }
  }

  const error = new Error("The AI response did not include structured output.");
  error.statusCode = 502;
  throw error;
}

function normalizeAiAnalysis(parsedInterview, modelResult, config) {
  const excerptMap = new Map(parsedInterview.excerpts.map((excerpt) => [excerpt.id, excerpt]));
  const codedExcerptMap = new Map();

  (modelResult.coded_excerpts || []).forEach((item) => {
    const excerpt = excerptMap.get(item.excerpt_id);

    if (!excerpt) {
      return;
    }

    codedExcerptMap.set(item.excerpt_id, {
      id: excerpt.id,
      responseId: excerpt.responseId,
      responseLabel: excerpt.responseLabel,
      text: excerpt.text,
      memo: cleanText(item.memo),
      codes: {
        descriptive: {
          label: cleanText(item.descriptive_code) || "General Experience",
          description: "AI-assigned topic code for this excerpt."
        },
        process: normalizeStringList(item.process_codes).slice(0, 2),
        inVivo: cleanText(item.in_vivo_code) || excerpt.text,
        emotion: cleanNullableText(item.emotion_code)
      }
    });
  });

  const codedExcerpts = parsedInterview.excerpts.map((excerpt) => {
    const coded = codedExcerptMap.get(excerpt.id);

    if (!coded) {
      const error = new Error(
        `The AI response did not return a coded result for excerpt ${excerpt.id}.`
      );
      error.statusCode = 502;
      throw error;
    }

    return coded;
  });

  const themes = normalizeThemes(modelResult.themes || [], codedExcerpts);
  const methodSummary = buildMethodSummary(codedExcerpts);
  const totalCodes = codedExcerpts.reduce((sum, excerpt) => {
    return (
      sum +
      1 +
      excerpt.codes.process.length +
      1 +
      (excerpt.codes.emotion ? 1 : 0)
    );
  }, 0);
  const summaryPoints = normalizeStringList(modelResult.summary_points).slice(0, 4);

  return {
    source: "ai",
    engine: {
      mode: "AI-enhanced",
      provider: config.provider,
      model: config.model,
      detail: `OpenAI ${config.model}`
    },
    responses: parsedInterview.responses,
    codedExcerpts,
    methodSummary,
    themes,
    summaryPoints: summaryPoints.length
      ? summaryPoints
      : buildFallbackSummary(parsedInterview.responses, codedExcerpts, themes, methodSummary, totalCodes),
    totalCodes
  };
}

function normalizeThemes(themeItems, codedExcerpts) {
  const excerptMap = new Map(codedExcerpts.map((excerpt) => [excerpt.id, excerpt]));

  return themeItems
    .map((theme) => {
      const excerptIds = uniqueValues(
        (theme.excerpt_ids || []).filter((id) => excerptMap.has(id))
      );
      const relatedExcerpts = excerptIds
        .map((id) => excerptMap.get(id))
        .filter(Boolean);

      const responseCount = uniqueValues(
        relatedExcerpts.map((excerpt) => excerpt.responseId)
      ).length;

      return {
        label: cleanText(theme.title) || "Untitled Theme",
        description: "AI-synthesized theme derived from the coded excerpts.",
        excerptCount: relatedExcerpts.length,
        responseCount,
        topProcesses: countTopValues(
          relatedExcerpts.flatMap((excerpt) => excerpt.codes.process),
          3
        ),
        topEmotions: countTopValues(
          relatedExcerpts
            .map((excerpt) => excerpt.codes.emotion)
            .filter(Boolean),
          2
        ),
        topPhrases: countTopValues(
          relatedExcerpts.map((excerpt) => excerpt.codes.inVivo),
          3
        ),
        summary: cleanText(theme.summary) || "No theme memo was returned."
      };
    })
    .filter((theme) => theme.excerptCount > 0)
    .sort(
      (left, right) =>
        right.excerptCount - left.excerptCount ||
        left.label.localeCompare(right.label)
    )
    .slice(0, 6);
}

function buildMethodSummary(codedExcerpts) {
  const descriptiveLabels = codedExcerpts.map(
    (excerpt) => excerpt.codes.descriptive.label
  );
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

function buildFallbackSummary(
  responses,
  codedExcerpts,
  themes,
  methodSummary,
  totalCodes
) {
  const topTheme = themes[0];
  const topProcessMethod = methodSummary.find((item) => item.id === "process");
  const topEmotionMethod = methodSummary.find((item) => item.id === "emotion");

  return [
    `The AI coding pass reviewed ${codedExcerpts.length} excerpt${codedExcerpts.length === 1 ? "" : "s"} across ${responses.length} response${responses.length === 1 ? "" : "s"} and applied ${totalCodes} total codes.`,
    topTheme
      ? `${topTheme.label} emerged as the strongest synthesized theme, spanning ${topTheme.responseCount} response${topTheme.responseCount === 1 ? "" : "s"}.`
      : "No single synthesized theme clearly dominated the coded excerpts.",
    topProcessMethod && topProcessMethod.examples.length
      ? `The most visible process signals were ${topProcessMethod.examples
          .slice(0, 3)
          .map((item) => item.label)
          .join(", ")}, while emotion codes most often reflected ${topEmotionMethod && topEmotionMethod.examples.length ? topEmotionMethod.examples.slice(0, 2).map((item) => item.label).join(" and ") : "mixed affect"}.`
      : "The coding set leaned more heavily on topical and In Vivo codes than on repeated process labels."
  ];
}

function parseInterview(rawInput) {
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
  const excerpts = responses.flatMap((response) =>
    splitExcerpts(response.text).map((text) => ({
      id: excerptId++,
      responseId: response.id,
      responseLabel: response.label,
      text
    }))
  );

  return {
    responses,
    excerpts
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
  const excerpts = text
    .split(/(?<=[.!?;])\s+/)
    .map((excerpt) => excerpt.trim())
    .filter(Boolean);

  return excerpts.length ? excerpts : [text.trim()].filter(Boolean);
}

function countTopValues(values, limit) {
  const counts = new Map();

  values.forEach((value) => {
    if (!value) {
      return;
    }

    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

function normalizeStringList(values) {
  return uniqueValues(
    Array.isArray(values)
      ? values.map((value) => cleanText(value)).filter(Boolean)
      : []
  );
}

function cleanText(value) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function cleanNullableText(value) {
  const cleaned = cleanText(value);
  return cleaned || null;
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

module.exports = {
  analyzeInterviewWithAI,
  getAiStatus
};
