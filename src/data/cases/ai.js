export default [
  {
    id: "policy-bot",
    title: "Design a Spring AI assistant for private company policies.",
    brief:
      "Employees ask about leave rules. Policies differ by region and some documents are restricted to HR.",
    clarify:
      "Which identity determines access? Do answers need citations? I’ll require authenticated users, current policies only and a link to the exact supporting section.",
    design:
      "An ingestion job splits approved documents by heading and stores text, source ID, version, region and access labels with each embedding. POST /questions accepts the question. The server resolves identity and entitlements. Return answer, citations and an insufficient-evidence flag.",
    flow: "Limit search to authorized current material before retrieval. Recheck access on matches. If evidence is weak, decline and give an HR contact. Otherwise pass the question and relevant excerpts into ChatClient. Match returned citation IDs against permitted results before displaying an answer.",
    tradeoff:
      "More passages can improve recall but increase cost and conflicting evidence. Version the index and remove superseded documents. Do not rely on a prompt to hide private data. Use a store that can enforce filters or separate indexes by access boundary.",
    test: "Ask the same question as an employee and an HR manager. Inspect retrieved IDs as well as output. Also test an expired policy, a missing rule and a document containing unrelated instructions.",
    followUp: "How would you detect whether retrieval or generation failed?",
    reply:
      "Check first whether the correct section was among retrieved passages. Then compare each claim to that section. Track retrieval hits, grounded answers and correct refusals separately.",
  },
  {
    id: "support-agent",
    title: "Design a support assistant that can request refunds safely.",
    brief:
      "Users want to describe a problem in chat. A model may choose the wrong order or repeat a tool call.",
    clarify:
      "Which operations can happen automatically? I’ll allow reading owned orders and preparing a proposal. A refund requires direct user confirmation.",
    design:
      "Expose narrow order lookup and proposal tools. The server derives the owner and refundable balance. Store RefundProposal(id, owner, order, amount, expiry, state). Only an authenticated confirmation endpoint can submit the actual refund.",
    flow: "The assistant requests an order summary. The service verifies ownership and eligibility. Display a server-rendered preview of amount and order. On confirmation recheck eligibility and atomically reserve the amount and mark the proposal pending. Send a command with a stable provider key.",
    tradeoff:
      "An extra confirmation costs a click. It prevents a model-generated instruction from being the sole authority for moving money. Keep tool results minimal and never send card details to the model.",
    test: "Test a second user’s order, expired proposals, changed balance and duplicate confirmation. On a provider timeout keep the request pending until reconciliation. Verify one refund and an audit trail.",
    followUp: "What happens if the model is offline?",
    reply:
      "The ordinary order and refund screens should still work. The payment path is independent of the conversational interface.",
  },
];
