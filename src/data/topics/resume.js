export default [
  {
    id: "intro",
    title: "Tell me about yourself.",
    answer:
      "Start with something you can verify. “I’m Musaddik, based in Pune. I’m preparing for Java backend roles. Right now I’m working on [one small feature I can show]. One issue I learned to solve was [specific bug].” Replace the brackets with real work. If you are still learning, describe what you are studying instead.",
    followUp: "Can you show me a concrete example?",
    reply:
      "Choose one runnable program. Explain the input, expected output, actual failure and change you made. If you cannot show a project yet, start by implementing the library exercise in Core Java.",
  },
  {
    id: "intern",
    title: "What did you personally change during your internship?",
    answer:
      "First verify the role, dates and your exact contribution. Name one task you personally completed, the part a teammate owned and how you validated your change. If you only observed a migration, say that. Remove any unsupported role or bullet from your résumé.",
    followUp: "How would you discuss the mapping exercise?",
    reply:
      "If it was practice, describe it as practice. Sketch the comma-separated data and the book_author table from the SQL lessons, run a test query and explain how invalid IDs are handled. Never invent a production result.",
  },
  {
    id: "wallet",
    title: "Walk me through a wallet transfer.",
    answer:
      "For a design exercise, say “I would give each transfer a unique request ID, validate ownership and balance, and write both ledger entries in one database transaction. I would return a stored receipt on retry.” If you built part of it, identify exactly which part and show the test.",
    followUp: "Have you used Kafka in this project?",
    reply:
      "If you have only studied it, say “I have studied the design, but haven’t integrated Kafka here.” Then explain why a notification can run separately and what happens if the same event arrives twice.",
  },
  {
    id: "library",
    title: "Show how a library would handle the last copy.",
    answer:
      "Use the last-copy exercise. Start with one copy and two requests. Trace the two reads, the conflicting writes and the rule you need. Distinguish the synchronized in-memory fix from a database update across replicas.",
    followUp: "What do you have working today?",
    reply:
      "Run only what you have tested. For example, a Java example may prove how one object behaves. It does not prove that a deployed Spring service handles concurrent database transactions. State that boundary.",
  },
  {
    id: "refactor",
    title: "Describe a refactor you can demonstrate.",
    answer:
      "Pick a small rule such as computing transfer fees. Write tests for zero, an ordinary amount and a rounding boundary. Move two rules into separate FeePolicy implementations. Re-run the same tests. Once you have done this you can discuss a specific before and after.",
    followUp: "Was that extra code worth it?",
    reply:
      "Explain which change became simpler. If the rule never varies, keeping one method can be more readable. Show a new rule that can be introduced without rewriting checkout.",
  },
  {
    id: "ratings",
    title: "How do you discuss coding practice without relying on a score?",
    answer:
      "Choose one problem you solved yourself. Explain a slow approach, what work it repeats, how you improved it and the trade-off. Include only profile ratings and counts you can verify and date them if they have changed.",
    followUp: "How do you connect problem solving to backend work?",
    reply:
      "For a book catalog, compare repeated list scans with a map keyed by ID. Discuss the memory cost, updates and what changes when multiple servers need the same authoritative record.",
  },
  {
    id: "ai-experience",
    title: "How much Spring AI experience do you have?",
    answer:
      "State your current level. If you are just starting, “I’m learning Spring AI and haven’t shipped a model-backed feature” is enough. Once you have tested an example, explain exactly what was real and what used a fake model.",
    followUp: "What would be your first experiment?",
    reply:
      "Take two short library rules. Write a supported question, an ambiguous one and an unanswerable one. Label the evidence and expected refusal. A working evaluation sheet is a better starting point than listing tools you have never tried.",
  },
  {
    id: "incident",
    scenario: true,
    title: "A library search is slow. How would you investigate?",
    answer:
      "I would reproduce one slow search, time the controller, cache and database work separately, and inspect the query count and execution plan. Then I would change one thing and repeat the same test with the same data.",
    followUp: "How much did your fix improve performance?",
    reply:
      "Give numbers only if you measured them. Name the dataset, traffic level and before-and-after latency. If this is a proposed investigation, explain what you would measure without claiming a result.",
  },
].map((q) => ({ ...q, section: "Interview stories" }));
