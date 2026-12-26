export default {
  topic: "java",
  id: "legacy",
  name: "Vector, Stack & Hashtable",
  title: "Replacing a legacy collection without changing the answer",
  related: [],
  drills: [
    {
      id: "legacy-1",
      section: "Vector, Stack & Hashtable",
      title: "Why prefer a Deque over Stack for new undo code?",
      answer:
        "The interface describes operations at the ends. A Stack inherits Vector’s indexed operations, which can let a caller insert an action halfway through history.",
      followUp: "Does ArrayDeque automatically replace Vector’s locking?",
      reply:
        "No. Keep it local or arrange protection if several threads can access it.",
    },
    {
      id: "legacy-2",
      section: "Vector, Stack & Hashtable",
      title:
        "A report reversed after a Stack migration. What would you change?",
      answer:
        "Check whether the report used iteration or removal. With push() on an ArrayDeque, use descendingIterator() for oldest-first display while leaving pop() newest-first.",
      followUp: "What is a useful regression test?",
      reply:
        "Push A then B, assert that the displayed report is A then B, then assert the next undo still returns B.",
      scenario: true,
    },
    {
      id: "legacy-3",
      section: "Vector, Stack & Hashtable",
      title: "How do Hashtable and HashMap treat missing values?",
      answer:
        "Hashtable rejects nulls, so a null lookup indicates no matching entry for a valid key. A HashMap can store null and may need containsKey() to distinguish the two states.",
      followUp: "Would ConcurrentHashMap accept a null value?",
      reply:
        "No. A missing mapping has a clear meaning during concurrent lookup.",
    },
    {
      id: "legacy-4",
      section: "Vector, Stack & Hashtable",
      title: "Does a Vector Enumeration make concurrent reporting safe?",
      answer:
        "It can continue without reporting a modification. That alone does not guarantee one coherent version of the data.",
      followUp: "How can I freeze the report?",
      reply:
        "Take a copy while holding the same monitor as all writers, then format it outside the monitor.",
      scenario: true,
    },
    {
      id: "legacy-5",
      section: "Vector, Stack & Hashtable",
      title: "What does EnumSet buy over a HashSet of enum constants?",
      answer:
        "The possible keys are known in advance. A compact bit representation can test membership efficiently and iteration follows declaration order.",
      followUp: "How do I create an empty one?",
      reply:
        "Call EnumSet.noneOf(Permission.class). The class tells Java which enum defines the allowed members.",
    },
  ],
  check: [
    "After pushing A then B into ArrayDeque, which element does its ordinary iterator see first?",
    0,
    ["B", "push() inserted B at the front."],
    [
      "A",
      "That would be the oldest item and is available first through descendingIterator().",
    ],
    [
      "Neither until pop() runs",
      "Iteration can inspect both without consuming them.",
    ],
  ],
  body: `A billing service stores pending actions in a Stack. The reviewer suggests an ArrayDeque. You change the declaration, call the same \`push()\` method and every undo still works. Yet the audit report now lists actions backwards. How could both observations be true?

## Read the two contracts separately

A stack returns the most recent action first. That describes \`pop()\`. It tells us very little about what an iterator sees. Java’s old Stack class extends Vector and pushes onto the end. A Deque pushes onto the front.

~~~unpack
Deque<String> undo = new ArrayDeque<>();
Deque<String>|Interface|A double-ended queue can work as a stack. Use push(), peek() and pop() consistently.
undo|Variable|The caller needs the last action first. Hide indexed edits that could break this order.
new ArrayDeque<>()|Class|A resizable array-based deque. It rejects null and needs coordination when shared by multiple writers.
~~~

~~~sequence
Push A|A|The first entry is both the oldest and the newest.
Push B|A B or B A|Stack appends B. Deque inserts B at the front. Iteration follows different directions.
Undo|B|Both pop operations return B. A removal-only test would miss the reversed report.
~~~

> Undo test mein dono baar B nikla. Lekin agar user saari actions ki history dekhega, toh pehle A dikhna chahiye ya B? Migration se pehle ye bhi test karo.

## Check ordering, empty values and old readers

~~~java
import java.util.*;

public class OldUndo {
    public static void main(String[] args) throws Exception {
        Stack<String> old = new Stack<>();
        Deque<String> next = new ArrayDeque<>();
        for (String item : List.of("A", "B")) {
            old.push(item);
            next.push(item);
        }
        System.out.println(old);
        System.out.println(next);
        System.out.println(old.pop() + " " + next.pop());
        Hashtable<String, Integer> prices = new Hashtable<>();
        try {
            prices.put("book", null);
        } catch (NullPointerException e) {
            System.out.println("null rejected");
        }
    }
}
~~~

~~~output
[A, B]
[B, A]
B B
null rejected
~~~

To preserve the old report, walk \`next.descendingIterator()\` before popping. Now try an empty stack. \`old.peek()\` throws EmptyStackException. \`next.peek()\` returns null. An empty \`next.pop()\` throws NoSuchElementException. Decide which result the caller expects before swapping implementations.

## Decide what to do with synchronization

Vector synchronizes many individual methods. Its older \`elements()\` method returns an Enumeration. Read with \`hasMoreElements()\` and \`nextElement()\`. An enumeration from Vector lacks the modification checks its iterator normally uses. That gives you no reliable snapshot during concurrent edits.

Hashtable rejects null keys and values. A HashMap permits them and offers no built-in protection for concurrent writes. ConcurrentHashMap disallows nulls and supplies atomic per-key operations. Check how the program updates related keys before replacing one table with another.

For a fixed set of flags such as permissions, \`EnumSet.of(Permission.READ, Permission.WRITE)\` gives a compact set specialized for one enum. Adding the flag twice is harmless. A permission report iterates in enum declaration order. Reordering enum constants can therefore alter the report.`,
};
