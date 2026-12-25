export default {
  topic: "java",
  id: "linkedlist",
  name: "LinkedList",
  title: "Walking nodes with LinkedList",
  related: [],
  drills: [
    {
      id: "linkedlist-1",
      section: "LinkedList",
      title: "Is inserting at position n/2 constant time?",
      answer:
        "Finding the node by number is linear. Once a cursor is there the local relinking has constant cost.",
      followUp: "Does a ListIterator help an ArrayList in the same way?",
      reply:
        "It tracks position but cannot remove the need to shift array entries.",
    },
    {
      id: "linkedlist-2",
      section: "LinkedList",
      title: "Which methods let LinkedList act like a queue?",
      answer:
        "offerLast appends and pollFirst removes the oldest entry. Both operate at known ends.",
      followUp: "Why avoid storing null in that queue?",
      reply: "A null poll result would be ambiguous with an empty queue.",
    },
    {
      id: "linkedlist-3",
      section: "LinkedList",
      title: "Why does cursor.set fail right after add?",
      answer:
        "No element has been returned since the insertion. set needs the last item crossed by next or previous.",
      followUp: "How can I replace the new entry?",
      reply: "Move previous to cross it, then call set.",
      scenario: true,
    },
    {
      id: "linkedlist-4",
      section: "LinkedList",
      title: "What does getFirst do on an empty LinkedList?",
      answer:
        "It throws NoSuchElementException. peekFirst returns null instead.",
      followUp: "When is throwing useful?",
      reply:
        "When emptiness violates an invariant and silently skipping an item would hide a bug.",
    },
  ],
  check: [
    "After next returns B and previous is called immediately, what comes back?",
    0,
    ["B", "The cursor crosses the same item in reverse."],
    ["A", "That would take another previous call if A precedes B."],
    ["C", "You would move forward with next for C."],
  ],
  body: `A playlist editor already has a cursor halfway through a song list. Inserting beside that cursor and inserting at a number supplied by a client sound identical. Their costs are different.

## Draw the references

In a doubly linked list each node stores an item plus links to its previous and next neighbors. The list knows both ends. With A linked to C, inserting B in between connects A to B and B to C in both directions.

Those link changes take a fixed amount of work. Finding the right neighbors can dominate the cost. OpenJDK starts near the closer end for an indexed operation. Even the nearer end can be half a million nodes away.

## Move the cursor once

~~~java
import java.util.*;

public class EditQueue {
    public static void main(String[] args) throws Exception {
        LinkedList<String> songs = new LinkedList<>(List.of("A", "C"));
        ListIterator<String> cursor = songs.listIterator(1);
        cursor.add("B");
        System.out.println(songs);
        System.out.println(cursor.next());
        cursor.set("D");
        System.out.println(songs.pollFirst());
        System.out.println(songs);
    }
}
~~~

~~~output
[A, B, C]
C
A
[B, D]
~~~

A ListIterator sits in a gap. Initially the gap is between A and C. After add it is between B and C. Next crosses C and returns it. The subsequent set replaces that last returned value with D. Only after finishing with the cursor do we remove from the front.

> Position tak pahunchne ka time aur wahan link badalne ka time alag gino. Sirf link badalna constant time hai.

## Debug a slow loop

In \`for (int i = 0; i < songs.size(); i++) use(songs.get(i));\` each get begins another walk. Summed across the list, this can take quadratic time. Pause a large example in a profiler and look for repeated calls to LinkedList.node. Switch to an enhanced for loop so one iterator continues from the previous position.

A linked representation also allocates a node per entry. Following many links can cost more processor cache misses than scanning consecutive array slots. Measure with the actual mix of reads and edits.

## Choose the simpler structure

For an ordinary response page use ArrayList. For a queue with frequent changes at the ends start with ArrayDeque. LinkedList earns its extra links when an algorithm benefits from repeated edits around an already positioned cursor or needs both List and Deque operations.`,
};
