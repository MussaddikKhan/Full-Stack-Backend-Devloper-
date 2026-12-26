export default {
  topic: "java",
  id: "set",
  name: "Set",
  title: "Using a Set to answer membership questions",
  related: [],
  drills: [
    {
      id: "set-1",
      section: "Set",
      title: "Does a Set have an index?",
      answer:
        "No positional access is required. Ask whether a value is present or iterate in the implementation’s order.",
      followUp: "How can I return ordered unique values as a List?",
      reply: "Build a LinkedHashSet then copy into an ArrayList.",
    },
    {
      id: "set-2",
      section: "Set",
      title: "What happens if I build Set.of with duplicate values?",
      answer:
        "It throws IllegalArgumentException. An ordinary mutable HashSet.add instead returns false on an equal duplicate.",
      followUp: "Does Set.copyOf() require a duplicate-free input list?",
      reply:
        "No. Equal duplicates collapse and one representative is retained.",
      scenario: true,
    },
    {
      id: "set-3",
      section: "Set",
      title: "Is set equality affected by insertion order?",
      answer:
        "Sets with the same members are equal even if their iteration orders differ.",
      followUp: "How is a List different?",
      reply: "A List also compares positions and repeated entries.",
    },
    {
      id: "set-4",
      section: "Set",
      title: "How can I represent roles drawn from one enum?",
      answer:
        "Use EnumSet.of or EnumSet.noneOf() with the role type. It uses a compact bit representation.",
      followUp: "Which order will it use?",
      reply: "Declaration order, regardless of insertion order.",
    },
  ],
  check: [
    "The same ID arrives three times. How many add calls return false on a fresh HashSet?",
    1,
    ["One", "Only the first call succeeds."],
    ["Two", "Both later calls find an existing entry."],
    ["Three", "The first insert changes membership."],
  ],
  body: `An exam portal receives the same application twice. You need the original input for an audit, the distinct IDs for processing and the duplicate IDs for a report. Those are three different outputs.

## Detect the second application

The first application arrives as \`" A "\`. The next is \`"A"\`. To a student these are the same ID. To Java, the spaces are characters. Agree on the rule for cleaning IDs before checking for repeats.

~~~unpack
boolean first = seen.add(rawId.strip());
boolean first|Result|True means this call inserted a new entry. False means the cleaned ID was already present.
seen.add|Set method|Try to put the ID into our set. An equal entry cannot be added twice.
rawId.strip()|Inner call|Remove surrounding whitespace before the set checks the text. Keep spaces inside the ID if the rules allow them.
~~~

When \`first\` is false, add the cleaned ID to a second set called \`repeated\`. For three copies of A, the first goes into \`seen\` and the next two both try to enter \`repeated\`. The repeated-ID report contains A exactly once.

## Turn a rule into a data structure

A Set holds at most one representative for each equal value. Its add result tells you whether membership changed. That lets one operation check and remember a new ID. A List would allow a second equal entry.

Decide what equal means first. Are spaces significant? Is case significant? Is the ID unique per campus? A wrong rule loses data even if the Set works perfectly.

## Split first visits from retries

~~~java
import java.util.*;

public class Applicants {
    public static void main(String[] args) throws Exception {
        var raw = List.of(" A ", "B", "A", "B", "A");
        Set<String> seen = new LinkedHashSet<>();
        Set<String> repeated = new LinkedHashSet<>();
        for (String id : raw) {
            String clean = id.strip();
            if (!seen.add(clean)) repeated.add(clean);
        }
        System.out.println(seen);
        System.out.println(repeated);
        System.out.println(raw.size());
    }
}
~~~

~~~output
[A, B]
[A, B]
5
~~~

Follow the exclamation mark in \`!seen.add(clean)\`. The first A goes into \`seen\` and returns true. The exclamation mark flips that to false, so nothing enters \`repeated\` yet.

| Cleaned arrival | New in seen? | Repeated IDs so far |
| --- | --- | --- |
| A | Yes | Empty |
| B | Yes | Empty |
| A | No | A |
| B | No | A, B |
| A | No | A, B |

Both sets happen to print the same two letters. They answer different questions. Add a single C to the raw list. It appears only in \`seen\` and the original list’s size grows from 5 to 6. To count **how often** A was submitted, you need a count per ID.

> Repeated IDs do hain, extra events teen hain. Interview mein pehle clear karo ki interviewer IDs maang raha hai ya count.

## Combine two membership lists

For students in either course, copy one set and call \`addAll()\` with the other. For students in both use \`retainAll()\`. For students only in the first use \`removeAll()\`. These methods mutate the receiver. Copy first if the original is still needed.

## Debug unexpected duplicates

Log the length and normalized form of a harmless sample. Try two objects created separately with the same ID. If both survive a HashSet, inspect equals() and hashCode(). If students from different campuses disappear, include the campus in the key. Keep permanent uniqueness in a database when multiple servers process applications.`,
};
