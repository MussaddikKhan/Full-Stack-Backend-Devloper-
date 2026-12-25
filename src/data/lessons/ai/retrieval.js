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

## Diagnose a wrong answer

Search for ten labeled questions. Suppose the correct passage is among the first four results for eight questions. Retrieval hit rate at four is 8/10. Suppose the model gives a supported answer for only six of those eight. Improving the prompt might help those two generation failures. It cannot reliably repair the two cases where retrieval never found the evidence.

Exact book codes such as CS-104 benefit from keyword or ID lookup. Combine that with semantic retrieval for descriptions. Test empty results and intentionally unanswerable questions as carefully as normal ones.

> Pehle dekhna sahi paragraph mila tha ya nahi. Agar evidence hi galat hai, toh model ko “please be accurate” likh kar problem solve nahi hogi.`,
};
