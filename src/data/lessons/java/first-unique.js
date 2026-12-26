export default {
  topic: "java",
  id: "first-unique",
  name: "Stream coding · text frequency",
  title: "Which character occurs only once and comes first?",
  related: [],
  drills: [
    {
      id: "first-unique-1",
      section: "Stream coding · text frequency",
      title: "Why does distinct().findFirst() give the wrong answer?",
      answer:
        "Distinct keeps one copy of each value, including repeated ones. It loses the information needed to distinguish one occurrence from many.",
      followUp: "What does it return on aabb?",
      reply: "It returns a, although neither letter appears exactly once.",
    },
    {
      id: "first-unique-2",
      section: "Stream coding · text frequency",
      title: "How do I return all unique characters in order?",
      answer:
        "Keep the same ordered counts, filter entries with count one, map code points to strings and collect them with Collectors.joining().",
      followUp: "What changes on a😀ab?",
      reply: "Both the emoji and b survive, in that order.",
      scenario: true,
    },
    {
      id: "first-unique-3",
      section: "Stream coding · text frequency",
      title: "Why use Optional instead of returning a space?",
      answer:
        "A space is a legitimate character under this contract. A sentinel space could represent either success or absence.",
      followUp: "Can I keep the result numeric?",
      reply:
        "Yes. Return OptionalInt and only decode the code point for display.",
    },
    {
      id: "first-unique-4",
      section: "Stream coding · text frequency",
      title: "How would case-insensitive matching change the program?",
      answer:
        "Define case handling and normalization before counting. Locale-independent lowercase with Locale.ROOT may be enough for a stated simple policy.",
      followUp: "What if I need the original spelling?",
      reply:
        "Keep a mapping back to the original input. Some transformations can change how many code points appear.",
      scenario: true,
    },
    {
      id: "first-unique-5",
      section: "Stream coding · text frequency",
      title: "Could findFirst() skip reading the rest of the original input?",
      answer:
        "The grouping terminal operation must consume the full input to know final counts. Only the later map traversal can stop at the first winner.",
      followUp: "What if the stream never ends?",
      reply:
        "You need a fixed window or a provisional answer that can change as more characters arrive.",
    },
  ],
  check: [
    "What is the first unique code point of abacbZ under the stated case-sensitive rule?",
    0,
    ["c", "Both a and b repeat. The c comes before Z."],
    ["a", "The second a disqualifies the first one."],
    ["Z", "It occurs once but appears after c."],
  ],
  body: `An interviewer asks for the first non-repeating character. You answer with a frequency map. Then they pass an emoji, a repeated letter and an empty string. There are three decisions hiding inside the question. What counts as a character? Which order matters? How do we represent no answer?

## Agree on the contract

For this version, count Unicode code points. Treat uppercase and lowercase separately, include spaces and preserve input order. Return an empty result if every code point repeats. One visible symbol can contain multiple code points, so this is not a general solution for every user-perceived character.

With the input \`a😀ab\`, the letter a occurs twice. Both 😀 and b occur once, but the emoji came first. Java's \`chars()\` visits UTF-16 code units and can split the emoji. \`codePoints()\` gives the number representing the whole emoji in this example.

~~~sequence
First pass|a, 😀, a, b|We cannot return the first a yet. A later a can change its count.
Counts|2, 1, 1|A LinkedHashMap keeps the first appearance of each distinct code point. Updating a count leaves its position alone.
Selection|😀|Skip a because its count is two. Return the first entry with count one.
~~~

> Pehla a padhte hi answer mat do. Ho sakta hai aakhri letter bhi a ho. Pehle count poora karo, phir original order mein winner dhundo.

## Read the collector inside out

~~~unpack
Collectors.groupingBy(cp -> cp, LinkedHashMap::new, Collectors.counting())
cp -> cp|Grouping rule|Two identical numeric code points go into the same group.
LinkedHashMap::new|Map factory|Remember which distinct code point appeared first.
Collectors.counting()|Downstream collector|Store a Long count for each group instead of keeping a list of every occurrence.
~~~

## Run a Java 8 solution on three inputs

~~~java
import java.util.*;
import java.util.stream.*;

public class FirstSymbol {
    static Optional<String> firstUnique(String text) {
        Map<Integer, Long> counts = text.codePoints()
            .boxed()
            .collect(Collectors.groupingBy(cp -> cp,
                LinkedHashMap::new, Collectors.counting()));
        return counts.entrySet().stream()
            .filter(entry -> entry.getValue() == 1L)
            .map(entry -> new String(Character.toChars(entry.getKey())))
            .findFirst();
    }

    public static void main(String[] args) throws Exception {
        for (String text : Arrays.asList("a\\uD83D\\uDE00ab", "aabb", "")) {
            System.out.println(firstUnique(text).orElse("none"));
        }
    }
}
~~~

~~~output
😀
none
none
~~~

\`boxed()\` turns the numeric stream into a stream of Integer objects for the collector. Comparing a Long with \`1L\` unboxes it to a numeric value. \`Character.toChars()\` creates the one or two UTF-16 units needed by String. The two Unicode escapes in the first input form the emoji together. If your terminal cannot display it, test with an ordinary letter instead. The last two inputs both have no answer, so the caller chooses the fallback text.

## Repair a solution that passes easy examples

Replacing \`LinkedHashMap::new\` with \`HashMap::new\` can return a different winner. The counts still look correct. The map simply never promised first-seen order. Test \`"zba"\` where every count is one and the first letter is deliberately late in the alphabet.

~~~java
Map<Integer, Integer> counts = new HashMap<>();
text.codePoints().forEach(cp -> counts.merge(cp, 1, Integer::sum));
OptionalInt winner = text.codePoints()
    .filter(cp -> counts.get(cp) == 1)
    .findFirst();
~~~

This second solution can safely use a hash map because it walks the **original string** again to choose the winner. Both solutions take expected linear time and space proportional to the number of distinct code points. A fixed array is simpler if the interviewer guarantees a small alphabet such as lowercase English letters.`,
};
