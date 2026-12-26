export default {
  topic: "java",
  id: "patterns-text",
  name: "Regex & StringBuilder",
  title: "Parsing a line without losing fields",
  related: [],
  drills: [
    {
      id: "string-joiner",
      section: "Regex & StringBuilder",
      title: "How do I join names without a trailing comma?",
      answer:
        "Use String.join() for an existing collection or StringJoiner with a delimiter, prefix and suffix when accumulating values.",
      followUp: "What if no values arrive?",
      reply:
        "StringJoiner uses the prefix and suffix unless setEmptyValue() specifies an alternative.",
    },
    {
      id: "patterns-text-1",
      section: "Regex & StringBuilder",
      title: "What is the difference between replace and replaceAll()?",
      answer:
        "String.replace with character sequences replaces literal matches. replaceAll() interprets the pattern as regex and the replacement can contain group references.",
      followUp: "What if my replacement contains a literal dollar sign?",
      reply:
        "Use Matcher.quoteReplacement() for literal replacement text with a regex.",
    },
    {
      id: "patterns-text-2",
      section: "Regex & StringBuilder",
      title: "Why does a pattern match in find but fail in matches?",
      answer:
        "find looks for a matching subsequence. matches requires the entire input region to match.",
      followUp: "Which should validate a whole ID?",
      reply: "Use matches with a clearly bounded pattern for the ID.",
      scenario: true,
    },
    {
      id: "patterns-text-3",
      section: "Regex & StringBuilder",
      title: "Can I share Pattern and Matcher between requests?",
      answer:
        "A compiled Pattern is immutable and shareable. A Matcher tracks mutable input and match state.",
      followUp: "What should each request create?",
      reply: "Create its own matcher from the shared pattern.",
    },
    {
      id: "patterns-text-4",
      section: "Regex & StringBuilder",
      title: "Why did a tiny substring once retain a huge file?",
      answer:
        "Older JDKs could share backing arrays for substrings. Modern OpenJDK generally copies the requested range for a proper substring.",
      followUp: "Should I rely on the physical representation?",
      reply: "No. Use the API contract and measure the deployed runtime.",
    },
  ],
  check: [
    "Which split limit preserves all trailing empty fields?",
    0,
    ["A negative value", "The trailing empty strings are retained."],
    ["Zero", "Trailing empty fields are dropped."],
    ["One", "The entire input becomes one field."],
  ],
  body: `A log record contains a code, a city and an optional remark separated by dots. One input ends with a dot. The final empty field disappears and a later array read fails.

## The missing last column

Read \`A.Pune.\` one field at a time. The code is A. The city is Pune. The remark is empty. That last dot matters. Without it we cannot tell whether the sender supplied the third field at all.

~~~unpack
String[] parts = raw.split(Pattern.quote("."), -1);
raw.split|Method|Ask the original String for an array of fields. This method expects a search pattern as its separator.
Pattern.quote(".")|Nested call|A dot normally matches almost any character in a regular expression. Quoting it makes the dot stand for itself.
-1|Limit argument|A negative limit keeps the empty fields at the end. Without this argument, the final empty remark would disappear.
~~~

Read the expression from the inside out. Java first prepares a literal dot pattern, then uses that pattern to separate the fields. Print each field between brackets. \`[A][Pune][]\` makes the missing text visible.

## Decide whether a separator is literal

String.split accepts a regular expression. A dot matches nearly any single character in regex syntax. Pattern.quote turns a literal delimiter into a safe regex. The one-argument split drops trailing empty values. A negative limit preserves them.

## Keep the empty remark

~~~java
import java.util.regex.Pattern;

public class ParseLog {
    public static void main(String[] args) throws Exception {
        String raw = "A.Pune.";
        String[] parts = raw.split(Pattern.quote("."), -1);
        System.out.println(parts.length);
        StringBuilder result = new StringBuilder();
        for (String part : parts) {
            result.append('[').append(part).append(']');
        }
        System.out.println(result);
        System.out.println(raw.replace(".", "/"));
    }
}
~~~

~~~output
3
[A][Pune][]
A/Pune/
~~~

The array has length 3. In the loop, \`result.append('[')\` writes an opening bracket and returns the same builder. Each next call adds to the existing text.

| Field | Text after this pass |
| --- | --- |
| A | \`[A]\` |
| Pune | \`[A][Pune]\` |
| Empty text | \`[A][Pune][]\` |

Finally \`raw.replace(".", "/")\` operates on the original String. This method treats the dot as a literal and returns a new String. The trailing slash tells us the last separator survived.

## Debug a missing field

Remove the negative limit and rerun. The first line changes to two. Stop at parsing and validate the number of parts before indexing. If a real format allows quoted delimiters, escaped quotes or line breaks, use a format-aware parser.

For many appended pieces use a local StringBuilder. StringBuffer synchronizes individual methods but a sequence of edits can still interleave. Small fixed concatenations with plus are often clearer and modern compilers can optimize them.`,
};
