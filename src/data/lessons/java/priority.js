export default {
  topic: "java",
  id: "priority",
  name: "PriorityQueue",
  title: "Serving urgent jobs before ordinary jobs",
  related: [],
  drills: [
    {
      id: "priority-1",
      section: "PriorityQueue",
      title: "How do I make a max-priority queue of integers?",
      answer:
        "Pass Comparator.reverseOrder() to the constructor. The largest number now compares first.",
      followUp: "Can I just negate every int?",
      reply: "Negating Integer.MIN_VALUE overflows. A comparator is safer.",
    },
    {
      id: "priority-2",
      section: "PriorityQueue",
      title: "Can low priority jobs starve?",
      answer:
        "Yes. A constant stream of urgent jobs can keep ordinary work waiting.",
      followUp: "How can the service prevent it?",
      reply:
        "Reserve a share of capacity for old jobs or periodically rebuild priorities using waiting time.",
      scenario: true,
    },
    {
      id: "priority-3",
      section: "PriorityQueue",
      title: "Does a comparison of zero discard a ticket?",
      answer:
        "No. PriorityQueue permits ties and duplicates. Equal priority does not promise FIFO order.",
      followUp: "What makes the tie deterministic?",
      reply: "Add a unique increasing arrival sequence as the next comparison.",
    },
    {
      id: "priority-4",
      section: "PriorityQueue",
      title: "Is removal of an arbitrary ticket logarithmic?",
      answer:
        "Looking for the exact object by value can require a linear scan. Restoring the heap after locating it is a separate cost.",
      followUp: "When is a second index useful?",
      reply:
        "Frequent cancellations by ID may justify a structure that supports indexed removal.",
    },
  ],
  check: [
    "What is guaranteed to be first according to the comparator?",
    0,
    [
      "peek() on a nonempty queue",
      "The head has the highest scheduling priority.",
    ],
    [
      "The last element returned by iteration",
      "Iteration has no sorted order guarantee.",
    ],
    ["The oldest insertion", "Only an explicit tie rule can rely on arrival."],
  ],
  body: `An urgent repair should run before an older routine ticket. Among equally urgent repairs the first request should win. Priority alone leaves half that rule unspecified.

## Order by urgency and then arrival

PriorityQueue exposes the smallest item according to its comparator. Give urgent work a smaller rank. Use a sequence number as a second key so two urgent jobs never depend on an accidental heap arrangement.

A binary heap keeps each parent before or tied with its children. The root is ready to read in O(1). Insertion and head removal can move a value through a logarithmic number of levels. Siblings need no particular order.

## Drain a copy for a report

~~~java
import java.util.*;

public class TicketOrder {
    record Ticket(int rank, int arrival, String id) {}

    public static void main(String[] args) throws Exception {
        var order = Comparator.comparingInt(Ticket::rank)
            .thenComparingInt(Ticket::arrival);
        var jobs = new PriorityQueue<>(order);
        jobs.add(new Ticket(3, 1, "A"));
        jobs.add(new Ticket(1, 2, "B"));
        jobs.add(new Ticket(1, 3, "C"));
        var report = new PriorityQueue<>(jobs);
        while (!report.isEmpty()) System.out.println(report.poll().id());
        System.out.println(jobs.size());
    }
}
~~~

~~~output
B
C
A
3
~~~

B beats C on arrival. Both beat A on rank. Polling repairs the heap before each next choice. The original queue still contains all three entries.

## Debug a misleading printout

A for loop over the queue can show A before C. Only the head has a priority guarantee. Compare the poll sequence against an independently sorted list. If a ticket changes priority in place, the heap cannot see the change. Remove the old value and reinsert an updated one.`,
};
