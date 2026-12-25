export default {
  topic: "ai",
  id: "models",
  name: "AI from zero",
  title: "What a language model actually predicts",
  related: ["model", "prompt", "temperature", "window"],
  drills: [
    {
      id: "models-1",
      section: "AI from zero",
      title: "What is a hallucination in a language model response?",
      answer:
        "It is a plausible statement unsupported by the available evidence or contradicted by facts. An invented library deadline is one example.",
      followUp: "Does lowering temperature remove hallucinations?",
      reply:
        "No. It changes sampling behavior. A likely answer can still be unsupported.",
    },
    {
      id: "models-2",
      section: "AI from zero",
      title:
        "What is the difference between a prompt and the model’s parameters?",
      answer:
        "A prompt is input for a particular request. Parameters are learned values used in computing predictions.",
      followUp: "Do previous chats automatically appear in every request?",
      reply:
        "No. The application or provider must manage conversation state and supply relevant context.",
    },
    {
      id: "models-3",
      section: "AI from zero",
      title: "What is attention in simple terms?",
      answer:
        "It lets a model combine information from different token positions when building a representation for the current context. A pronoun can draw information from a noun earlier in the passage.",
      followUp: "Is a high attention weight proof of a fact?",
      reply:
        "No. A numerical relationship inside a model does not verify a statement against a trusted source.",
    },
  ],
  body: `Imagine typing “The student borrowed a” into your phone. It offers “book”. A language model does something related, on a much larger scale. It estimates what pieces of text could come next given the context it has received. That explains both its usefulness and why it can sound confident while being wrong.

## Tokens and context

A **token** is a unit of input or output. A common word may fit in one token. A long identifier, a number or Hindi text may break into several. The exact split depends on the model’s tokenizer. This matters because the model has a finite context window and many providers bill by token count.

For an imaginary 8,000-token window, suppose instructions take 500 tokens, old messages take 3,000, retrieved policies take 3,500 and the new question takes 200. That leaves 800 for a response under this simplified combined limit. To reserve 1,500, remove at least 700 input tokens. Check provider-specific limits too.

## From a prompt to an answer

~~~flow
Messages|Instructions|The application supplies system instructions, relevant history, evidence and the user’s request. The model cannot see a private library database unless you provide access through the application.
Tokens|Input IDs|The tokenizer represents the text as token IDs. The model builds contextual numerical representations that depend on the surrounding text.
Prediction|Next token|The model produces scores for possible next tokens. A decoding strategy picks one, then repeats with the updated sequence.
Response|Generated text|Generation ends at a stopping condition or limit. The application still needs to validate facts, permissions and structure.
~~~

During **training**, examples influence the model’s learned parameters. During **inference**, the model uses those parameters to generate a result for a particular input. Providing new text in a prompt changes the current context. It does not ordinarily retrain the model.

Temperature influences how strongly a sampling strategy favors more likely tokens. Lowering it may reduce variation. It cannot supply missing evidence. A model with no access to the current library rules may produce the same incorrect loan duration on every attempt.

## Separate knowledge from authority

Suppose a document says “General collection books can be borrowed for 14 days.” Ask how long a reference-only book may leave the building. The general rule alone does not answer that question. A helpful response identifies the missing policy and asks for it. Answering “14 days” is an unsupported generalization.

Compare three user requests.

| Request | Reliable source | Appropriate model role |
| --- | --- | --- |
| Explain how borrowing works | Approved rules | Explain and cite the rule |
| Is copy 42 available now? | Live catalog | Explain the lookup result |
| Borrow copy 42 for me | Authorized loan service | Collect intent and ask for confirmation |

> Model ke paas tumhare database ki live copy nahi hai. Woh fluent jawab de sakta hai, par proof tumhare system ko dena hai.

## First experiment without an API key

Write two sentences of library policy. Ask a friend three questions: one answered directly, one requiring both sentences, and one impossible to answer. Mark the supporting sentence for each claim. Now design the response when support is missing. This tiny exercise is the beginning of an evaluation dataset.

**Interview answer.** “I would use generation to explain verified information. For changing facts I would retrieve the current source. For an action I would require an authorized service. I would evaluate both correct answers and appropriate refusals.”`,
};
