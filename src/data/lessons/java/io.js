export default {
  topic: "java",
  id: "io",
  name: "Files & batch imports",
  title: "Reading a file larger than memory",
  related: ["import"],
  drills: [
    {
      id: "io-parser",
      section: "Files & batch imports",
      title: "When would you choose SAX over DOM?",
      answer:
        "For a large sequential XML import, SAX emits events without retaining a full document tree. DOM simplifies repeated navigation through a small tree.",
      followUp: "What work does SAX require?",
      reply:
        "Maintain the current record state explicitly and handle text delivered in several events.",
    },
    {
      id: "io-properties",
      section: "Files & batch imports",
      title: "How do I load Unicode configuration from a properties file?",
      answer:
        "Use Properties.load with a Reader opened for the agreed charset. The InputStream overload follows ISO-8859-1 conventions.",
      followUp: "What if a required value is absent?",
      reply:
        "Fail startup with a clear message. Only supply defaults for optional values.",
    },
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

## Process a file you cannot fit in memory

A clerk can count titles by reading each page and keeping a running total. Carrying the entire library to the desk first would make the job harder. Java can also read a file a line at a time.

~~~unpack
try (var lines = Files.lines(file, StandardCharsets.UTF_8)) {
try|Resource management|Java closes the stream when this block finishes, including when a later operation throws.
Files.lines|Static method|Open a stream that supplies lines of text as you consume them. You do not get a list holding every line.
file, StandardCharsets.UTF_8|Arguments|Give the path to the file and the rule for converting bytes into text. The writer used UTF-8 too.
~~~

Take a file containing Java, a blank line and SQL. Start at zero, add one for Java, skip the blank line and add one for SQL. The count is two. A later call to \`lines.toList()\` on a fresh stream would collect all lines again. The memory benefit depends on what you do after opening the file.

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

Replacing \`readAllLines()\` with a stream does not automatically bound memory. Calling \`toList()\` on that stream still collects every item. Sorting the full input can require buffering too. A set containing every ID ever encountered can become as large as the file.

For a database import, read 500 validated records, write that batch, release its objects and continue. Five hundred is a starting experiment. Measure throughput, memory and rollback cost. When Hibernate tracks managed entities, flushing alone does not release those references. Clear the persistence context after the writes are safely synchronized.

## Recover after a crash

A job reads records 1 through 500, writes the books and stores the next record number as 501. A crash between those two writes can cause duplicate rows on restart. Put the checkpoint and business writes in the same database transaction. Use a unique source key and identify the exact version of the input file.

CSV can contain a quoted comma or even a newline. A naive split on commas or physical lines will break those records. Use a real CSV parser and count logical records when checkpointing.

> Chhoti file pe run hona sirf happy path hai. Import ke beech mein process band karke dekho. Restart ke baad kitne records bache aur kitne duplicate hue?

Test the last partial batch with 501 records. The most common hidden bug is flushing every full group while forgetting the final single row.

## Run the import on a temporary file

Create a known input so the example works without downloading a second file. Close the stream before deleting the temporary file.

~~~java
import java.nio.file.*;
import java.nio.charset.StandardCharsets;

public class TitleImport {
    public static void main(String[] args) throws Exception {
        Path file = Files.createTempFile("books", ".txt");
        try {
            Files.writeString(file, "Java\\n\\nSQL\\n", StandardCharsets.UTF_8);
            try (var lines = Files.lines(file, StandardCharsets.UTF_8)) {
                System.out.println(lines.filter(s -> !s.isBlank()).count());
            }
        } finally {
            Files.deleteIfExists(file);
        }
    }
}
~~~

~~~output
2
~~~

The text written to the file contains three lines, Java, an empty line and SQL. \`Files.lines()\` supplies them without their line endings. The filter asks \`!s.isBlank()\` and keeps the two titles. \`count()\` triggers reading and returns 2.

Replace the middle empty line with three spaces. The result stays 2. Now try \`!s.isEmpty()\` in the filter. The result becomes 3 because a line with spaces has characters even though it looks blank.

The inner \`try\` closes the stream before the outer \`finally\` tries to delete the temporary file. If opening a real file fails, inspect the resolved path, permissions and encoding. If opening succeeds and the count is wrong, print each rejected line between brackets.`,
};
