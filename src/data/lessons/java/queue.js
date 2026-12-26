export default {
  topic: "java",
  id: "queue",
  name: "Queue & ArrayDeque",
  title: "One container, two processing orders",
  related: [],
  drills: [
    {
      id: "queue-1",
      section: "Queue & ArrayDeque",
      title: "How do add and offer differ on a full bounded queue?",
      answer:
        "An ordinary capacity failure makes add throw IllegalStateException and offer return false. Handle that result.",
      followUp: "Can ArrayDeque enforce a fixed limit?",
      reply:
        "Its constructor capacity is an initial allocation hint. Use a bounded queue for a hard limit.",
    },
    {
      id: "queue-2",
      section: "Queue & ArrayDeque",
      title: "What is the difference between element and peek?",
      answer:
        "Both inspect the head. element throws when empty and peek returns null.",
      followUp: "Which consumes the item?",
      reply: "Neither. Use poll or remove to consume.",
    },
    {
      id: "queue-3",
      section: "Queue & ArrayDeque",
      title: "Why is a stack based on addLast() and pop wrong?",
      answer:
        "pop removes the first item. Pair addLast() with removeLast(), or use push and pop on the first end.",
      followUp: "How can one unit test catch it?",
      reply: "Insert A then B and verify that B leaves first.",
      scenario: true,
    },
    {
      id: "queue-4",
      section: "Queue & ArrayDeque",
      title: "Is every queue FIFO?",
      answer: "No. A priority queue orders its head using a priority rule.",
      followUp: "Which queue would you choose for a local FIFO?",
      reply:
        "Start with ArrayDeque for fast end operations and no per-entry link nodes.",
    },
  ],
  check: [
    "After push(A) and push(B), what does pop return?",
    1,
    ["A", "A is below B."],
    ["B", "Push and pop use the same end."],
    ["null", "Two entries are present."],
  ],
  body: `Customers should be served in arrival order. Undo should reverse the most recent edit first. Draw where new work enters and where the next item leaves.

## Choose the end before choosing the method

Customers A and B arrive in order. At a ticket window, A should be served first. In an editor, undo should reverse B first. Both behaviours can be built from a container with two ends, called a deque.

~~~unpack
String next = work.pollFirst();
String next|Result|Receive the removed item, or null when this deque has no item to return.
work|Deque variable|In our ArrayDeque we added A at the back, then B at the back. A is now at the front.
.pollFirst()|Method call|Remove from the front. To undo the last addition instead, remove from the back with pollLast().
~~~

If you only need to display who is next, use \`work.peekFirst()\`. Calling \`work.pollFirst()\` to refresh the screen would accidentally serve a customer on every refresh.

## Name the two ends

A Queue defines a head for removal. A FIFO queue adds at the tail and removes at the head. A Deque allows work at both ends. Using the same end for push and pop gives a stack, also called last in first out.

ArrayDeque uses an array with positions that wrap around. Advancing the head usually leaves the other entries in place. Growth occasionally copies references, making end operations amortized constant time.

## Compare the two orders

~~~java
import java.util.*;

public class WorkOrder {
    public static void main(String[] args) throws Exception {
        Deque<String> work = new ArrayDeque<>();
        work.offerLast("A");
        work.offerLast("B");
        System.out.println(work.pollFirst());
        work.push("urgent");
        System.out.println(work.pop());
        System.out.println(work.peek());
        System.out.println(work.poll());
        System.out.println(work.poll());
    }
}
~~~

~~~output
A
urgent
B
B
null
~~~

Draw the front of the queue on the left. Start with \`[A, B]\`.

| Operation | What the caller receives | What remains |
| --- | --- | --- |
| \`work.pollFirst()\` | A | B |
| \`work.push("urgent")\` | No result | urgent, B |
| \`work.pop()\` | urgent | B |
| \`work.peek()\` | B | B |
| \`work.poll()\` | B | Empty |
| \`work.poll()\` | null | Empty |

B is printed twice but served once. The first call only looked. If you change the final operation to \`work.remove()\`, an empty queue raises \`NoSuchElementException\`. Pick the form that matches whether an empty queue is expected during normal use.

## Debug an empty queue

Replace the final poll with remove. It throws NoSuchElementException. Use poll when emptiness is routine and explicitly handle null. ArrayDeque forbids null elements, so null is a reliable signal here. In a shared worker pipeline use a concurrent or blocking implementation.`,
};
