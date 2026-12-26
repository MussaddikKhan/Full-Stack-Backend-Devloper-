export default {
  topic: "ai",
  id: "retrieval",
  name: "Embeddings & RAG",
  title: "Teach a chatbot to use a library rulebook",
  related: [
    "embedding",
    "rag",
    "vector",
    "chunk",
    "hybrid",
    "drift",
    "hallucination",
    "ragadvisor",
    "ingest",
    "policy-bot",
  ],
  drills: [
    {
      id: "retrieval-1",
      section: "Embeddings & RAG",
      title: "What is chunk overlap and why is it used?",
      answer:
        "It repeats some neighboring text so a boundary is less likely to separate connected facts. It increases storage and may return nearly identical passages.",
      followUp: "How do you decide the amount?",
      reply:
        "Compare source recall and duplicate results on examples where the evidence crosses section boundaries.",
    },
    {
      id: "retrieval-2",
      section: "Embeddings & RAG",
      scenario: true,
      title:
        "Two policies contain opposite answers and both score highly. What should the system do?",
      answer:
        "Apply authoritative metadata such as effective dates, region and document priority. If the conflict remains unresolved, explain the ambiguity and escalate.",
      followUp: "Why not choose whichever ranks first?",
      reply:
        "Semantic rank measures relevance, while policy authority depends on business rules.",
    },
  ],
  body: `A student asks “How long can I keep a textbook?” The official handbook says “Course texts are issued for seven days.” An exact search for textbook might miss the passage. We need to find relevant evidence before asking a model to write an explanation.

## Open the handbook before answering

Imagine two pages on your desk. One says course texts can be borrowed for seven days. Another says novels can be borrowed for fourteen. A student asks about a textbook. The hard part is choosing the right page before writing a sentence.

~~~sequence
Question|Textbook?|Look for passages related to textbooks, including the phrase course texts. Restrict the search to rules this student is allowed to see.
Evidence|7 days|Bring back the relevant paragraph and its page number. Check that it applies to this library and the current term.
Answer|One week|Explain the rule and show the supporting passage. If the search found only a novel policy, say the textbook rule could not be verified.
~~~

This pattern is called **retrieval-augmented generation**, often shortened to RAG. Retrieval finds evidence. Generation turns the evidence into an answer. If the reply says fourteen, inspect the retrieved paragraphs first. That tells you whether to fix the search or the way the evidence was used.

## Embeddings without the jargon

An embedding is a list of numbers produced from a piece of content. A useful embedding model puts related meanings near one another in its representation. Imagine a toy model with just two dimensions, borrowing and payment. A loan question could be [1, 0]. A loan rule could be [0.9, 0.1] and a payment rule [0, 1]. The first rule points much closer to the question.

Real vectors often have hundreds or thousands of coordinates without neat labels. Cosine similarity compares directions by dividing the dot product by the product of vector lengths. For our toy question the loan rule scores about 0.994 and the payment rule scores zero. The score measures similarity. It is not a probability that the answer is true.

## Build an index before the question arrives

1. Read approved documents and retain the source, revision and permissions.
2. Split them into meaningful passages. Keep a rule together with its exceptions and headings.
3. Embed each passage using a consistent model and store the vector alongside the original text and metadata.
4. On replacement publish the new revision and retire old passages. Remove inaccessible material from results immediately.

If a page says “all loans last fourteen days, except course texts, which last seven”, splitting at the comma can create two individually misleading passages. Test retrieval specifically on these exceptions.

## Retrieve, then generate

~~~flow
Question|Textbook loan|Authenticate the student and select the current library and permitted documents.
Search|Top matches|Embed the query with a compatible model. Retrieve authorized passages and keep the original source IDs.
Context|Rule 3.2|Supply the relevant rule text with instructions to decline unsupported claims. A vector alone is not the source text.
Answer|7 days|Return an explanation and a verifiable citation. Check that the source supports the number and the correct category of book.
~~~

This is **retrieval-augmented generation**. It changes the evidence supplied at request time. Fine-tuning changes learned parameters through training. For a rulebook that changes every semester it is usually easier to update an index and track revisions.

## Find the stage that lost the answer

The student sees fourteen days for a textbook. Open the list of passages retrieved for that request. If it contains only the novel policy, the model never received the course rule. Check the search terms, permissions, document version and how the handbook was split into passages.

Now suppose the correct seven-day passage was first and the answer still said fourteen. Compare the exact input sent to the model with the retrieved passages. The application may have dropped a paragraph to fit the input limit. If the rule made it through, inspect how the model chose between conflicting passages.

Take ten questions with known answers and keep the best four search results per question.

| Observation | Calculation | What it tells you |
| --- | --- | --- |
| Evidence appears for eight | 8 / 10 = 80% | Search found the required passage eight times |
| Six of those eight get supported answers | 6 / 8 = 75% | Two answers went wrong even with good evidence |
| Six supported answers overall | 6 / 10 = 60% | The end user sees both kinds of error |

A new prompt can help with the second group. It cannot reliably recover a missing fact. For exact codes like CS-104, test a direct ID lookup alongside meaning-based search. Keep unanswerable questions in a separate group and check that the system admits when evidence is missing.`,
};
