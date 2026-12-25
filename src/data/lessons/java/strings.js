export default {
  topic: "java",
  id: "strings",
  name: "Strings & equality",
  title: "Why two equal values can behave differently",
  related: ["string", "pool", "concat", "immutable", "equality", "record"],
  drills: [
    {
      id: "strings-1",
      section: "Strings & equality",
      title: "How is StringBuilder different from StringBuffer?",
      answer:
        "StringBuilder is mutable and normally used by one thread. StringBuffer synchronizes individual operations.",
      followUp: "Is a sequence of two calls automatically atomic?",
      reply:
        "No. Another thread could run between calls. Prefer a local builder with clear ownership.",
    },
    {
      id: "strings-2",
      section: "Strings & equality",
      title: "What does String.intern() return?",
      answer:
        "It returns a canonical pooled string for the same contents. A matching pooled string is reused.",
      followUp: "Is interning every request parameter a good default?",
      reply:
        "No. It adds pool work and memory pressure with uncertain reuse. Compare contents directly.",
    },
    {
      id: "strings-3",
      section: "Strings & equality",
      scenario: true,
      title: "Why is an emoji sometimes two characters according to length()?",
      answer:
        "String.length counts UTF-16 code units. A supplementary Unicode code point takes two units.",
      followUp: "Does counting code points give the number of visible symbols?",
      reply:
        "Not always. Combining marks or joined emoji can form one visual symbol from several code points.",
    },
    {
      id: "strings-4",
      section: "Strings & equality",
      title: "How do you compare two arrays by content?",
      answer:
        "Arrays.equals compares the elements of a one-dimensional array. Ordinary array equals checks identity.",
      followUp: "What about nested arrays?",
      reply:
        "Use Arrays.deepEquals for nested object arrays. Records containing arrays need care if content equality is intended.",
    },
    {
      id: "strings-5",
      section: "Strings & equality",
      title: "How do you compare possibly null references safely?",
      answer:
        "Objects.equals(a,b) handles both-null and one-null cases before using equals.",
      followUp: "How is empty text different from missing text?",
      reply:
        "An empty string is an actual object containing zero characters. Null represents the absence of a reference.",
    },
  ],
  body: `A login test succeeds with a hard-coded role but fails with the same letters read from a form. If the characters match, what else could the program be comparing?

## Two questions about one string

~~~java
String a = "ADMIN";
String b = "AD" + "MIN";
String c = new String("ADMIN");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
~~~

The output is true, false, true. \`==\` on references asks whether two variables point to the very same object. The first two expressions are compile-time constants. Java shares the literal through a string pool. The explicit constructor requests a distinct object. String’s \`equals\` compares the character sequence.

An object you define inherits identity-based equality from Object unless you provide another policy. A \`Book\` identified by a permanent catalog ID might use that ID for equality. A pair of coordinates might use both numbers. Decide what “same” means before writing any code.

## Why strings cannot change

~~~java
String title = "java";
String copy = title;
title = title.toUpperCase(java.util.Locale.ROOT);
System.out.println(copy);
~~~

The original text remains \`java\`. The variable title now points to the uppercase result. Sharing immutable objects is useful for safe reuse, including as keys in a lookup table. A field marked final only prevents assigning a different reference. A final list can still accept new elements if it is mutable.

If you append a thousand rows to a string by repeatedly rebuilding a growing prefix, earlier characters may be copied many times. A local StringBuilder lets you append into a reusable buffer and create the final String once. For one small expression such as a greeting, ordinary concatenation is clearer.

## Design a safe value

~~~java
record Receipt(String id, java.util.List<String> items) {
    Receipt {
        items = java.util.List.copyOf(items);
    }
}
~~~

A Java 17 record gives you accessors, a constructor and value-based equality and hashing for its components. Its fields are final. Without the copy above a caller could still edit the supplied list. The compact constructor replaces that input with an unmodifiable snapshot. Because the elements here are Strings, the elements themselves are safe to share.

> Final reference ka matlab hai variable doosri list ko point nahi karega. List ke andar ki cheezein badal sakti hain.

## Explain a production bug

Suppose a customer is displayed twice after a data import. Compare the exact inputs, including spaces and casing. Decide whether the business treats them as equivalent. If it does, normalize at the boundary and enforce the same rule in storage. Do not lowercase arbitrary passwords or IDs.

For custom equality, check reflexivity, symmetry, transitivity and consistency. Equal objects must have equal hash codes. We will see why that last promise matters when we look inside a HashMap.`,
};
