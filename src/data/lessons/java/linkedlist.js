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
        "offerLast() appends and pollFirst() removes the oldest entry. Both operate at known ends.",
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
      title: "What does getFirst() do on an empty LinkedList?",
      answer:
        "It throws NoSuchElementException. peekFirst() returns null instead.",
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

## Insert a song without losing your place

Start with songs A and C. Put your finger between them. To insert B, the playlist must connect A to B and B to C in both directions. The interesting cost is finding the gap in the first place.

~~~unpack
ListIterator<String> cursor = songs.listIterator(1);
ListIterator<String>|Interface|A movable position in a list. It lets us go backwards as well as forwards and can support edits.
cursor|Variable|Think of the cursor as a gap between songs. It is still before C.
songs.listIterator(1)|Method call|Find the position whose next element has index 1. Reaching it can require walking through links.
~~~

Calling \`cursor.add("B")\` puts B before the cursor. The gap now sits between B and C. That explains why \`cursor.next()\` returns C. Repeatedly asking for a fresh position by number would throw away the work we did finding the gap.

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

After insertion the gap is \`A B • C\`. The call \`cursor.next()\` crosses C and returns it. That leaves the gap at the end. The next line \`cursor.set("D")\` edits the **last item returned**, so the playlist becomes A, B, D.

Now \`songs.pollFirst()\` takes A out of the list and gives it to the print statement. B and D remain. We have finished with the cursor before changing the list directly.

What if we called \`cursor.set("D")\` immediately after \`cursor.add("B")\`? Insertion leaves no last-returned entry eligible for replacement. Java throws \`IllegalStateException\`. Read an entry with \`next()\` or \`previous()\` first, and make sure you cross the one you intend to edit.

> Position tak pahunchne ka time aur wahan link badalne ka time alag gino. Sirf link badalna constant time hai.

## Debug a slow loop

In \`for (int i = 0; i < songs.size(); i++) use(songs.get(i));\` each \`songs.get(i)\` begins another walk. Summed across the list, this can take quadratic time. Pause a large example in a profiler and look for repeated calls to LinkedList.node. Switch to an enhanced for loop so one iterator continues from the previous position.

A linked representation also allocates a node per entry. Following many links can cost more processor cache misses than scanning consecutive array slots. Measure with the actual mix of reads and edits.

## Choose the simpler structure

For an ordinary response page use ArrayList. For a queue with frequent changes at the ends start with ArrayDeque. LinkedList earns its extra links when an algorithm benefits from repeated edits around an already positioned cursor or needs both List and Deque operations.`,
};
