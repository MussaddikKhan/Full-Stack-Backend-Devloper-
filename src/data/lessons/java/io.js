export default {
  topic: "java",
  id: "io",
  name: "Files & batch imports",
  title: "Reading a file larger than memory",
  related: ["import"],
  drills: [
    {
      id: "io-1",
      section: "Files & batch imports",
      title: "How does a BufferedReader reduce overhead?",
      answer:
        "It reads blocks into memory so many character-level operations can reuse buffered input. This reduces calls to the underlying source.",
      followUp: "Does it load the whole file?",
      reply:
        "No. Its buffer is bounded, although an individual requested line or a downstream collection can still grow.",
    },
    {
      id: "io-2",
      section: "Files & batch imports",
      scenario: true,
      title:
        "A job using Files.lines eventually exhausts file descriptors. Why?",
      answer:
        "A file-backed stream owns an open resource. A terminal operation alone does not guarantee closure.",
      followUp: "What should wrap it?",
      reply:
        "Use try-with-resources around the Stream and finish the traversal before leaving that scope.",
    },
    {
      id: "io-3",
      section: "Files & batch imports",
      title: "What is serialization?",
      answer:
        "It converts an object or value into a representation suitable for storage or transfer. The receiver needs a compatible format.",
      followUp: "Why choose a versioned DTO for a public API?",
      reply:
        "It lets the wire contract evolve separately from persistence details and avoids exposing internal fields.",
    },
    {
      id: "io-4",
      section: "Files & batch imports",
      title: "How do you choose a batch size?",
      answer:
        "Measure the round trips saved, memory retained, transaction duration and acceptable retry cost. Start modestly and compare on realistic data.",
      followUp: "What if all rows must appear together?",
      reply:
        "Load into staging, validate the full version and switch visibility atomically. Keep incomplete staging data invisible.",
    },
  ],
  body: `Suppose the college sends you a catalog with two million titles. Your laptop can load a small sample. The service container has only 512 MB. How do you make the work depend on one batch rather than the entire file?

## Bytes become characters

Files store bytes. A character encoding tells a reader how to interpret those bytes as text. UTF-8 can represent both Java and जावा. Choosing the wrong encoding may turn names into unreadable characters. Use a byte stream for an image and a character reader with an explicit charset for a text file.

The reader holds a buffer. This is a small working area that amortizes the cost of asking the operating system for more input. Your application can still ask for one line at a time.

~~~java
static long countTitles(java.nio.file.Path path)
        throws java.io.IOException {
    long count = 0;
    try (var in = java.nio.file.Files.newBufferedReader(
            path, java.nio.charset.StandardCharsets.UTF_8)) {
        String line;
        while ((line = in.readLine()) != null) {
            if (!line.isBlank()) count++;
        }
    }
    return count;
}
~~~

Here the format is one title per line. Null means end of input. An empty line is a real String and is skipped deliberately. Only the current line needs to remain reachable. A single enormous line can still be dangerous. Impose a size limit on untrusted records.

## Find the hidden collection

Replacing \`readAllLines\` with a stream does not automatically bound memory. Calling \`toList()\` on that stream still collects every item. Sorting the full input can require buffering too. A set containing every ID ever encountered can become as large as the file.

For a database import, read 500 validated records, write that batch, release its objects and continue. Five hundred is a starting experiment. Measure throughput, memory and rollback cost. When Hibernate tracks managed entities, flushing alone does not release those references. Clear the persistence context after the writes are safely synchronized.

## Recover after a crash

A job reads records 1 through 500, writes the books and stores the next record number as 501. A crash between those two writes can cause duplicate rows on restart. Put the checkpoint and business writes in the same database transaction. Use a unique source key and identify the exact version of the input file.

CSV can contain a quoted comma or even a newline. A naive split on commas or physical lines will break those records. Use a real CSV parser and count logical records when checkpointing.

> Chhoti file pe run hona sirf happy path hai. Import ke beech mein process band karke dekho. Restart ke baad kitne records bache aur kitne duplicate hue?

Test the last partial batch with 501 records. The most common hidden bug is flushing every full group while forgetting the final single row.`,
};
