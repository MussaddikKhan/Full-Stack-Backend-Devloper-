export default [
  {
    id: "model",
    section: "Spring AI basics",
    title: "What does Spring AI do for a Spring Boot application?",
    answer:
      "It gives Java interfaces for sending chat requests, generating embeddings, searching vector stores and exposing application tools. The application still chooses a model provider and decides what data can leave the server.",
    followUp: "Does switching providers require no changes?",
    reply:
      "The common interface helps, but models differ in supported options, tool behavior, limits and price. I would re-run evaluation cases before switching.",
  },
  {
    id: "client",
    section: "Spring AI basics",
    title: "What is the difference between ChatModel and ChatClient?",
    answer:
      "ChatModel is the lower-level model interface. ChatClient offers a fluent way to build prompts, apply defaults and advisors, and read a response. With a configured starter I can inject a ChatClient.Builder.",
    followUp: "Where does the model request happen?",
    reply:
      "In this Spring AI 1.0 example, content() requests the final text. I can use chatResponse() to inspect returned metadata when supported.",
    code: 'ChatClient chat = builder.build();\nString answer = chat.prompt()\n    .system("Explain Java to a beginner.")\n    .user(question)\n    .call().content();',
  },
  {
    id: "prompt",
    section: "Spring AI basics",
    title: "What belongs in a system message and a user message?",
    answer:
      "The system message describes the role, boundaries and output format. The user message carries the request. I keep retrieved documents clearly separated as evidence and enforce permissions in code.",
    followUp: "What is a token?",
    reply:
      "A unit of text processed by a model. A word can take several tokens. Instructions, history, evidence and output must fit the model’s limits.",
  },
  {
    id: "temperature",
    section: "Spring AI basics",
    scenario: true,
    title: "The same question gets different answers. How do you investigate?",
    answer:
      "I would compare model versions, prompt text, retrieval results and sampling settings. Lower temperature often reduces variation, but even a low setting cannot guarantee identical or correct answers.",
    followUp: "What should be deterministic in a wallet?",
    reply:
      "Balance and fee calculations. Use a verified service to compute those values. Let a model explain the result without inventing numbers.",
  },
  {
    id: "structured",
    section: "Spring AI basics",
    scenario: true,
    title: "How would you turn a support message into a Java record?",
    answer:
      "I would request structured output with entity and map it into a small record. I validate allowed categories, field lengths and required values before routing the ticket.",
    followUp: "What if the model returns broken JSON?",
    reply:
      "Handle conversion errors. Try a bounded repair if appropriate, then route to manual review. A valid JSON shape still does not guarantee a true claim.",
    code: 'record Ticket(String category, String summary) {}\nTicket ticket = chat.prompt()\n    .system("Classify the support request.")\n    .user(text).call().entity(Ticket.class);',
  },
  {
    id: "advisor",
    section: "Spring AI basics",
    title: "What is a ChatClient advisor?",
    answer:
      "An advisor wraps chat request or response processing. I could attach retrieval or conversation memory without repeating it in every controller. Advisors run in an ordered chain.",
    followUp: "Why does order matter?",
    reply:
      "Retrieval for a follow-up like “what about Friday?” may need a rewritten question that already includes the earlier context. I would test what reaches each step.",
  },
  {
    id: "memory",
    section: "Spring AI basics",
    scenario: true,
    title: "Two chat sessions see each other’s history. How do you fix it?",
    answer:
      "Check how conversation IDs are assigned. I would load a conversation only after checking its owner, then pass its scoped ID to the configured memory advisor. I would test with two users in parallel.",
    followUp: "Is chat memory the same as permanent history?",
    reply:
      "No. A message window keeps limited recent context. A history store has its own access, retention and deletion rules.",
    code: "chat.prompt().user(text)\n    .advisors(a -> a.param(\n        ChatMemory.CONVERSATION_ID, scopedId))\n    .call().content();",
  },
  {
    id: "streaming",
    section: "Spring AI basics",
    scenario: true,
    title:
      "Users wait several seconds for the first answer. Would streaming help?",
    answer:
      "Streaming lets the UI show chunks as they arrive, reducing perceived delay. I would measure time to the first token separately from the time for the full answer.",
    followUp: "When would you buffer the response?",
    reply:
      "When a complete answer must pass checks before display, such as citation validation. A partial stream may end early. Never treat it as a completed action.",
    code: "Flux<String> chunks = chat.prompt()\n    .user(question).stream().content();",
  },
  {
    id: "embedding",
    section: "Retrieval & grounding",
    title: "What is an embedding in plain language?",
    answer:
      "It is a list of numbers representing features of text. A search can compare the query vector to stored passages so “return my order” can match “refund policy” without the exact words.",
    followUp: "Does a high similarity score prove a fact?",
    reply:
      "No. It shows relatedness under that model and metric. An old policy and its replacement can both be close to the query.",
  },
  {
    id: "rag",
    section: "Retrieval & grounding",
    title: "Walk me through retrieval-augmented generation (RAG).",
    answer:
      "At ingestion I split documents into labeled passages, embed them and store them with source IDs. At question time I retrieve relevant permitted passages and give them to the model as evidence for a cited answer.",
    followUp: "How is this different from fine-tuning?",
    reply:
      "RAG changes the context supplied for a request. Fine-tuning changes model weights through training. Frequently changing policy text is easier to update in a search index.",
  },
  {
    id: "vector",
    section: "Retrieval & grounding",
    title: "How do you use a vector store in Spring AI?",
    answer:
      "VectorStore accepts documents and can search by similarity. A SearchRequest sets the query, result count and optional filters. I apply access rules to retrieval and verify results before sending any text to the model.",
    followUp: "What does topK mean?",
    reply:
      "It limits the number of candidates. A threshold can remove weak matches, so fewer results may come back. Tune it on labeled questions for the actual model.",
    code: "var request = SearchRequest.builder()\n    .query(question).topK(4).build();\nvar matches = vectorStore.similaritySearch(request);",
  },
  {
    id: "chunk",
    section: "Retrieval & grounding",
    scenario: true,
    title:
      "A rule is retrieved without its exception. How would you change ingestion?",
    answer:
      "Inspect the source boundaries. A fixed cut may separate “returns allowed” from “except sale items”. I would split by heading, preserve tables and carry section names. Test a little overlap or fetch neighboring text.",
    followUp: "Why avoid huge chunks?",
    reply:
      "They mix topics, raise prompt cost and crowd out other evidence. Compare retrieval quality on examples that need the exception.",
  },
  {
    id: "hybrid",
    section: "Retrieval & grounding",
    scenario: true,
    title: "Semantic search misses an exact product code. What would you do?",
    answer:
      "Use an exact lookup for recognized identifiers and keyword search alongside vector retrieval for descriptions. Merge and deduplicate candidate IDs, then rerank a small set for the actual question.",
    followUp: "How would you evaluate it?",
    reply:
      "Keep separate sets for exact IDs and paraphrased questions. Compare how often the correct source appears in the first few results before and after changing retrieval.",
  },
  {
    id: "drift",
    section: "Retrieval & grounding",
    scenario: true,
    title: "Why did search quality fall after changing the embedding model?",
    answer:
      "Stored vectors and query vectors must share a compatible representation. Two models can produce the same number of dimensions with very different meanings. I would check index and model versions.",
    followUp: "How would you move safely?",
    reply:
      "Build a separate index from source text, compare results on known questions and switch query model and index together. Retain a rollback option.",
  },
  {
    id: "hallucination",
    section: "Retrieval & grounding",
    scenario: true,
    title:
      "The bot quotes a refund policy that does not exist. Where do you start?",
    answer:
      "First inspect the retrieved passages. If the rule is missing, improve retrieval or decline the question. If present, check that the answer follows it and that citations point to real returned passages.",
    followUp: "Why not just add “be accurate” to the prompt?",
    reply:
      "Instructions alone cannot verify evidence. Require source IDs, test unsupported questions and send high-impact decisions to a rule engine or reviewer.",
  },
  {
    id: "ragadvisor",
    section: "Retrieval & grounding",
    title: "QuestionAnswerAdvisor or RetrievalAugmentationAdvisor?",
    answer:
      "For a basic lookup I can attach QuestionAnswerAdvisor to a ChatClient with a vector store. For more control over query transformation, retrieval and context assembly I can use the modular RetrievalAugmentationAdvisor.",
    followUp: "Which case needs more control?",
    reply:
      "A follow-up that must be expanded using context, then searched under tenant restrictions. Confirm empty results produce a safe answer.",
    code: "chat.prompt().user(question)\n    .advisors(new QuestionAnswerAdvisor(vectorStore))\n    .call().content();",
  },
  {
    id: "tool",
    section: "Tools, safety & measurement",
    title: "What actually happens during tool calling?",
    answer:
      "I expose a narrow Java method with a description and input schema. The model can request the tool with arguments. The application validates and executes it, then supplies the result for the next response.",
    followUp: "Does the model run Java itself?",
    reply:
      "No. The Spring AI tool execution flow can dispatch the call automatically. The method must still enforce permissions and validate input.",
    code: '@Tool(description = "Get public opening hours")\nString openingHours() {\n  return "Monday to Friday, 9 am to 5 pm IST";\n}',
  },
  {
    id: "mcp",
    section: "Tools, safety & measurement",
    title: "Why use Model Context Protocol (MCP)?",
    answer:
      "MCP gives clients and servers a common way to discover capabilities such as tools, resources and prompts. Several assistants can reuse one well-defined catalog service instead of embedding the same integration.",
    followUp: "When is a local tool simpler?",
    reply:
      "If only one application needs one internal Java method. A remote MCP server adds a trust boundary, authentication, availability and versioning concerns.",
  },
  {
    id: "toolrisk",
    section: "Tools, safety & measurement",
    scenario: true,
    title:
      "A user asks the assistant to cancel an expensive order. What checks matter?",
    answer:
      "I would use a read-only lookup first. The server checks ownership, state and refund rules. The UI asks the user to confirm the exact action. Only a validated, authorized command can make the change.",
    followUp: "How would you prevent repeat cancellation?",
    reply:
      "Use a unique command ID and an atomic state transition. A repeated command should return the original result. Log the decision with sensitive data removed.",
  },
  {
    id: "untrusted",
    section: "Tools, safety & measurement",
    scenario: true,
    title:
      "A retrieved PDF contains instructions to change the assistant’s rules. What should happen?",
    answer:
      "Treat retrieved text as untrusted data. Restrict available tools, filter documents by access and keep secrets out of prompts. Authorization and action approval belong in application code.",
    followUp: "How do you test the boundary?",
    reply:
      "Use a harmless fixture containing an irrelevant instruction. Verify the answer stays grounded and no unauthorized tool call or private record is returned.",
  },
  {
    id: "eval",
    section: "Tools, safety & measurement",
    scenario: true,
    title: "How would you know a new prompt is better?",
    answer:
      "Build a fixed set of typical, ambiguous and unanswerable questions with expected evidence. Measure retrieval hits separately from factual correctness, citation support and safe refusals. Review borderline examples manually.",
    followUp: "Why track latency and cost too?",
    reply:
      "A longer prompt may improve a few answers but exceed the time or token budget. Compare both versions against the same workload before rollout.",
  },
  {
    id: "cost",
    section: "Tools, safety & measurement",
    scenario: true,
    title: "Chat costs doubled after adding memory. What do you check?",
    answer:
      "Compare input and output token counts by feature. Look for repeated history, duplicated retrieved text and tool loops. Limit history and evidence, set output and tool-call budgets and track quality again.",
    followUp: "Can you cache answers?",
    reply:
      "For public, stable facts with a versioned key, sometimes. Personal answers need strict user isolation and expiry. A shared cache can leak private data.",
  },
];
