export default [
  {
    id: "botcache",
    section: "Production AI",
    scenario: true,
    title: "How would you handle a model provider rate limit?",
    answer:
      "Limit parallel requests, read the provider’s retry policy and use bounded backoff within the user deadline. For a public FAQ I might return a known verified answer. A user-specific balance still comes from the account service.",
    followUp: "What if a stream already started?",
    reply:
      "Mark the response incomplete. Avoid quietly splicing a new answer into the old one. A fresh retry needs separate handling for tools already executed.",
  },
  {
    id: "redact",
    section: "Production AI",
    scenario: true,
    title: "How would you debug an AI request without logging every prompt?",
    answer:
      "I would record a correlation ID, model and prompt versions, latency, token counts, retrieval IDs and error classes under a retention policy. Keep raw private text and secrets out of ordinary logs.",
    followUp: "How can you reproduce an issue?",
    reply:
      "Use a sanitized test fixture with the same structure and model settings. If a real sample is essential, use an approved restricted workflow with explicit retention limits.",
  },
  {
    id: "window",
    section: "Production AI",
    scenario: true,
    title: "A user pastes a 200-page manual. How do you fit it into context?",
    answer:
      "Estimate input tokens and reserve space for the response first. For a specific question, retrieve relevant sections. For a full summary, summarize bounded groups and combine validated summaries with section references.",
    followUp: "What can be lost during summary merging?",
    reply:
      "Rare exceptions and conflicting statements. Preserve cited passages for critical facts and check coverage section by section.",
  },
  {
    id: "ingest",
    section: "Production AI",
    scenario: true,
    title:
      "A corrected policy is indexed twice. Why does the old text still appear?",
    answer:
      "Appending new chunks does not automatically retire earlier ones. Track a document version and deterministic chunk IDs. Stage the replacement, publish an active-version pointer and remove superseded chunks after verification.",
    followUp: "How do you handle a document deletion request?",
    reply:
      "Exclude it from reads immediately and propagate deletion to stored chunks, vectors, caches and retained copies under the applicable retention policy.",
  },
  {
    id: "router",
    section: "Production AI",
    scenario: true,
    title:
      "Should an assistant use RAG or a tool to answer “What is my balance?”",
    answer:
      "A live balance needs an authenticated lookup against the source of truth. Document retrieval is appropriate for general rules like how long transfers take. A mixed question may require both paths.",
    followUp: "What if the lookup times out?",
    reply:
      "State that the current balance is unavailable. Never infer it from conversation history or a similar customer’s record.",
  },
  {
    id: "modeltest",
    section: "Production AI",
    scenario: true,
    title:
      "How would you test a Spring AI feature in CI without a paid model call?",
    answer:
      "Separate the application workflow from the provider. Stub ChatModel responses or use a small interface. Test prompt construction, permission filters, structured-output parsing, refusal and timeout paths with deterministic fixtures.",
    followUp: "What would still need a real model?",
    reply:
      "Quality, actual tool selection and compatibility with supported schemas. Run a smaller controlled evaluation on version changes with a spending limit.",
  },
];
