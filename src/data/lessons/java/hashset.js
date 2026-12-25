export default {
  topic: "java",
  id: "hashset",
  name: "HashSet & LinkedHashSet",
  title: "How a HashSet recognizes a duplicate",
  related: [],
  drills: [
    {
      id: "hashset-1",
      section: "HashSet & LinkedHashSet",
      title: "Is a constant hashCode legal?",
      answer:
        "It meets the equal-hash requirement but piles keys together and can make lookups expensive.",
      followUp: "Why does the sample use it?",
      reply:
        "To isolate equality from hash distribution in a tiny reproducible test.",
    },
    {
      id: "hashset-2",
      section: "HashSet & LinkedHashSet",
      title: "Why would contains fail for an element I can print?",
      answer:
        "A field used by equality or hashing may have changed since insertion. The search now follows a different path.",
      followUp: "How would you repair it?",
      reply:
        "Rebuild the set from stable keys and prevent key fields changing in place.",
      scenario: true,
    },
    {
      id: "hashset-3",
      section: "HashSet & LinkedHashSet",
      title: "Can HashSet store null?",
      answer: "Yes, once. A second null leaves membership unchanged.",
      followUp: "Do all sets accept it?",
      reply:
        "No. Set.of rejects null and a naturally ordered TreeSet cannot compare it.",
    },
    {
      id: "hashset-4",
      section: "HashSet & LinkedHashSet",
      title: "What does iterating a sparse HashSet cost?",
      answer:
        "Iteration can depend on table capacity plus the element count. An oversized table leaves many empty buckets to scan.",
      followUp: "How about LinkedHashSet?",
      reply: "It can traverse linked entries in time proportional to size.",
    },
  ],
  check: [
    "Two unequal keys have identical hashes. How many can HashSet retain?",
    2,
    ["Zero", "Collisions are allowed."],
    ["One", "Equality must also match to reject the second key."],
    [
      "Both",
      "The hash narrows the search and equality distinguishes the entries.",
    ],
  ],
  body: `Two book objects have different titles but describe the same physical copy. A librarian wants one reminder per copy. Use a small key representing identity and keep the changing title outside it.

## Follow one add

A typical HashSet stores each element as a key in a HashMap with a shared dummy value. The hash helps locate candidate entries. Equality decides if one of those candidates represents this key. A collision only means candidates share a location.

Equal objects must have equal hash codes. The reverse implication is false. Return a constant hash below to force the program to demonstrate this distinction.

## Force a collision

~~~java
import java.util.*;

public class UniqueCopies {
    record Copy(String branch, int id) {
        @Override public int hashCode() { return 7; }
    }

    public static void main(String[] args) throws Exception {
        Set<Copy> copies = new LinkedHashSet<>();
        System.out.println(copies.add(new Copy("East", 3)));
        System.out.println(copies.add(new Copy("West", 3)));
        System.out.println(copies.add(new Copy("East", 3)));
        copies.forEach(c -> System.out.println(c.branch()));
    }
}
~~~

~~~output
true
true
false
East
West
~~~

The record generates an equals method comparing both components. West collides with East yet stays because the branch differs. The final East is equal and is rejected. Remove the artificial hash override for a useful distribution.

> Same hash ka matlab bas itna hai ki dono candidates ek jagah mile. Same key ka faisla equality karegi.

## Debug order changing after deployment

HashSet does not promise traversal order. A different capacity or insertion history may change the printed sequence. LinkedHashSet links entries in encounter order and costs extra memory. Adding an existing member again leaves its original position in Java 17.

For a test that cares only about membership, compare sets directly. For a first-seen report, assert the order by converting the LinkedHashSet to a List. Test the deliberate collision above and a case where a duplicated ID is created by a different request.`,
};
