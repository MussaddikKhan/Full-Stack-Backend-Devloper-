export default {
  topic: "java",
  id: "strings",
  name: "Strings & equality",
  title: "Why two equal values can behave differently",
  related: ["string", "pool", "concat", "immutable", "equality", "record"],
  drills: [
    {
      id: "why-string-final",
      section: "Strings & equality",
      title: "Why is String final as well as immutable?",
      answer:
        "Preventing subclass overrides preserves assumptions about String behavior. Immutability also requires protecting the data from modification.",
      followUp: "Does marking any class final make it immutable?",
      reply: "No. A final class can expose setters or mutable fields.",
    },
    {
      id: "concat-compiler",
      section: "Strings & equality",
      title: "How does Java compile string concatenation?",
      answer:
        "Constant expressions may be folded. Modern javac can emit invokedynamic string concatenation for runtime operands. Older compilers often generated StringBuilder calls.",
      followUp: "How do I check my version?",
      reply:
        "Compile a method with a runtime argument and inspect javap -c. Compare with a literal-only expression.",
    },
    {
      id: "literal-count",
      section: "Strings & equality",
      title: 'How many strings are created by new String("Java")?',
      answer:
        "The new expression creates a distinct String. The literal refers to an interned String that may already exist. Counting two fresh allocations each time is wrong.",
      followUp: "Must the text itself be copied?",
      reply: "No. Immutable internal storage can be shared safely.",
    },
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
        "Arrays.equals(a, b) checks corresponding elements in a one-dimensional array. Calling a.equals(b) directly on an array asks whether both variables point to the very same array.",
      followUp: "What about nested arrays?",
      reply:
        "Use Arrays.deepEquals() for nested object arrays. Records containing arrays need care if content equality is intended.",
    },
    {
      id: "strings-5",
      section: "Strings & equality",
      title: "How do you compare possibly null references safely?",
      answer:
        "Objects.equals(a,b) handles both-null and one-null cases before calling equals().",
      followUp: "How is empty text different from missing text?",
      reply:
        "An empty string is an actual object containing zero characters. Null represents the absence of a reference.",
    },
  ],
  body: `A login test succeeds with a hard-coded role but fails with the same letters read from a form. If the characters match, what else could the program be comparing?

## Read the two comparisons aloud

The security desk has two badges printed with the word ADMIN. “Are these the very same badge?” and “Do these badges have the same word?” are different questions. For Java objects, \`==\` asks the first question. String content is usually the second.

~~~unpack
boolean allowed = "ADMIN".equals(role);
boolean allowed|Result|Save true or false. Here we are only checking the role text.
"ADMIN"|String literal|This known text is an object. Java lets us call a method directly on it.
.equals(role)|Method call|Compare the characters in order, including capitals and spaces. A null role gives false because the method runs on the literal.
~~~

Try a role of \`"ADMIN "\` with a trailing space. Even \`equals()\` returns false. When debugging data from a file, print delimiters around the value, for example \`"[" + role + "]"\`. Now the invisible space shows up before the closing bracket.

## Two questions about one string

~~~java
String a = "ADMIN";
String b = "AD" + "MIN";
String c = new String("ADMIN");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
~~~

The output is true, false, true. \`==\` on references asks whether two variables point to the very same object. The first two expressions are compile-time constants. Java shares the literal through a string pool. The explicit constructor requests a distinct object. String’s \`equals()\` compares the character sequence.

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

For custom equality, check reflexivity, symmetry, transitivity and consistency. Equal objects must have equal hash codes. We will see why that last promise matters when we look inside a HashMap.

## Run the identity trap

A test with two literals can hide an incorrect comparison. Use the same content from different sources and check all three results.

~~~java
public class LoginLabel {
    public static void main(String[] args) throws Exception {
        String role = new String("ADMIN");
        System.out.println(role == "ADMIN");
        System.out.println("ADMIN".equals(role));
        System.out.println(role.intern() == "ADMIN");
    }
}
~~~

~~~output
false
true
true
~~~

\`new String("ADMIN")\` creates a distinct object. The literal refers to the shared version, so \`role == "ADMIN"\` gives false. The two objects still hold the same five letters. That makes \`"ADMIN".equals(role)\` true.

The last line asks \`role.intern()\` for the shared representative of that text. The literal already uses it, so that reference comparison gives true. This does not change \`role\`. Print \`role == "ADMIN"\` once more and you still get false.

If a login check works for a literal and fails for a database value, compare characters. You do not need to put every incoming username into the string pool. Never grant privileges based only on role text sent by a browser.`,
};
