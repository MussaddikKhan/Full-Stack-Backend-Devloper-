export default {
  topic: "java",
  id: "list",
  name: "List",
  title: "List and the rules of a sequence",
  related: [],
  drills: [
    {
      id: "list-1",
      section: "List",
      title: "Does a List always support add?",
      answer:
        "Mutation is optional. The interface describes the operation but a particular implementation can reject it.",
      followUp: "How should a library communicate this?",
      reply:
        "Document ownership and mutability, or accept input to read and return a new result.",
    },
    {
      id: "list-2",
      section: "List",
      title: "Can two different implementations represent equal lists?",
      answer:
        "Yes. List equality compares corresponding elements in order and requires the same size. An ArrayList can equal a LinkedList.",
      followUp: "What if I reorder the elements?",
      reply: "Moving distinct values to different positions changes equality.",
    },
    {
      id: "list-3",
      section: "List",
      title: "How do I delete a page of entries in one call?",
      answer:
        "On a mutable list, use list.subList(from, to).clear(). The view includes from and excludes to.",
      followUp: "What happens to a saved view if I resize the parent directly?",
      reply:
        "Its subsequent behavior is undefined. Rebuild the view or take an independent copy.",
      scenario: true,
    },
    {
      id: "list-4",
      section: "List",
      title: "How do I move from a list to a typed array?",
      answer:
        "Use names.toArray(String[]::new) on Java 11 or later. The generator creates the requested array type.",
      followUp: "Why can a cast from toArray() fail?",
      reply:
        "The no-argument overload returns an Object array even if all the elements are Strings.",
    },
    {
      id: "list-5",
      section: "List",
      title: "How do I keep only the first visit to each page?",
      answer:
        "Build a LinkedHashSet from visits, then an ArrayList from that set if indexed access is needed.",
      followUp: "What information is lost?",
      reply:
        "Repeated events and their positions. Keep the original history for analytics.",
      scenario: true,
    },
  ],
  check: [
    "For two elements, which call adds a third at the end?",
    2,
    ["get(2)", "There is no element at index 2 yet."],
    ["set(2, x)", "Replacement requires an existing element."],
    ["add(2, x)", "There is a gap at index size() for insertion."],
  ],
  body: `A borrower visits Java, then SQL, then Java again. The next screen must show all three visits in that order. Even before choosing storage, you know two rules. Position matters and repeats are real events.

## Read the declaration from left to right

In \`List<String> visits = new ArrayList<>();\`, the left side says which operations your code can ask for. The angle brackets say each entry is a String. The right side creates the object that actually stores entries. The diamond \`<>\` asks the compiler to infer String.

If a method only prints titles, accept \`Iterable<String>\`. If it also needs the size, \`Collection<String>\` is useful. If it must read the third visit directly, ask for a \`List<String>\`. This lets a caller choose storage while making your requirements visible.

## Trace one edit at a time

Indexes count from zero. Two entries have indexes 0 and 1. There are **three** gaps where you could insert a new entry, before the first, between the two, or after the last.

~~~java
import java.util.*;

public class VisitList {
    public static void main(String[] args) throws Exception {
        List<String> visits = new ArrayList<>();
        visits.add("Java");
        visits.add("Java");
        visits.add(1, "SQL");
        System.out.println(visits);
        String old = visits.set(1, "JPA");
        System.out.println(old);
        System.out.println(visits.indexOf("Java"));
        System.out.println(visits.lastIndexOf("Java"));
        System.out.println(visits.remove("Java"));
        System.out.println(visits);
    }
}
~~~

~~~output
[Java, SQL, Java]
SQL
0
2
true
[JPA, Java]
~~~

The insertion makes room. The replacement returns SQL and keeps the length at three. The search starts from opposite ends. Finally removing a value finds the first matching Java and returns a boolean. Removing an index would have returned the old element.

> add beech mein jagah banata hai. set purani jagah ki value badalta hai. Isliye add ke baad size badhta hai aur set ke baad wahi rehta hai.

## Choose a list you can actually change

| Created with | Replace | Grow | Changes in the source visible? |
|---|---|---|---|
| Arrays.asList(array) | Yes | No | Yes |
| List.of("A") | No | No | No backing array exposed |
| new ArrayList<>(source) | Yes | Yes | Separate slots |
| Collections.unmodifiableList(source) | No | No | Yes |
| List.copyOf(source) | No | No | Separate snapshot of slots |

Both \`List.of\` and \`List.copyOf\` reject null entries. The snapshot still points at the same element objects. If those are mutable, changing a book title through another reference can still change what a reader sees.

## Debug an unsupported operation

Replace the first line with \`List<String> visits = Arrays.asList("Java");\`. The very next add throws \`UnsupportedOperationException\`. Read the first line of your own code in the trace. Inspect \`visits.getClass().getName()\`. You may see \`java.util.Arrays$ArrayList\`, an internal fixed-size view.

Copy it into \`new ArrayList<>(visits)\` if the contract requires growth. If the caller expects the original array to change, return the new list explicitly and update that caller. A local reassignment cannot replace their variable.`,
};
