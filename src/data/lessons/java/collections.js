export default {
  topic: "java",
  id: "collections",
  name: "Lists, sets & queues",
  title: "Choosing a Java collection",
  related: ["collections", "lists", "iterator", "ordering"],
  drills: [
    {
      id: "no-serial-contract",
      section: "Lists, sets & queues",
      title: "Why does Collection not extend Cloneable and Serializable?",
      answer:
        "Some collections are live views. A universal copy depth or durable form would be misleading. Implementations decide which extra contracts fit.",
      followUp: "Does a serializable list guarantee serialization succeeds?",
      reply:
        "No. A reachable non-serializable element can still fail the operation.",
    },
    {
      id: "collections-1",
      section: "Lists, sets & queues",
      title: "How do Collection, Collections and Map differ?",
      answer:
        "Collection is the main interface for groups like List and Set. Collections is a utility class. Map is a separate key-value interface.",
      followUp: "Can I still iterate through a map?",
      reply:
        "Yes. Its keySet(), values and entrySet() expose collection views backed by the map.",
    },
    {
      id: "collections-2",
      section: "Lists, sets & queues",
      scenario: true,
      title: "Why does list.remove(1) remove the wrong integer?",
      answer:
        "For a List of Integer the int overload removes an index. Calling remove(Integer.valueOf(1)) requests removal by value.",
      followUp: "Which duplicate is removed?",
      reply:
        "The first equal element. Use removeIf() if all matching entries should disappear.",
    },
    {
      id: "collections-3",
      section: "Lists, sets & queues",
      scenario: true,
      title:
        "Why can I replace an element in Arrays.asList() but cannot append?",
      answer:
        "It returns a fixed-size view backed by the supplied array. Slot replacement is possible but resizing is not.",
      followUp: "What if I need a mutable copy?",
      reply:
        "Construct an ArrayList from it. List.of() gives an unmodifiable list and rejects nulls.",
    },
    {
      id: "collections-4",
      section: "Lists, sets & queues",
      title: "What happens when a queue is empty?",
      answer:
        "On an empty queue, queue.poll() returns null and queue.remove() throws NoSuchElementException. Use queue.peek() when you want to see the next item without taking it out. It also returns null on an empty queue.",
      followUp: "Why prefer ArrayDeque over using ArrayList.remove(0)?",
      reply:
        "Removing from the head of an ArrayList shifts remaining entries. A deque can advance its head efficiently.",
    },
    {
      id: "collections-5",
      section: "Lists, sets & queues",
      title:
        "Can a PriorityQueue print elements in sorted order using a for loop?",
      answer:
        "Iteration provides no sorted traversal guarantee. Only the head follows the priority rule.",
      followUp:
        "How do I consume elements in order without losing the original?",
      reply:
        "Copy the queue and repeatedly poll the copy. Choose a comparator that resolves important ties.",
    },
    {
      id: "collections-6",
      section: "Lists, sets & queues",
      title: "When should a list be pre-sized?",
      answer:
        "If I have a reasonable estimate of the number of appends, pre-sizing can avoid repeated array copies.",
      followUp: "Can too much capacity hurt?",
      reply:
        "Yes. Reserving a huge array for a small result wastes memory. Capacity is a performance hint, not a count.",
    },
  ],
  body: `Your library has three requests. Show the last books a student viewed. List the authors they follow. Work through book return requests in arrival order. The values may all be strings, but the operations are different.

## One student, three different screens

A student opens Java, SQL and Java again. The history screen needs all three visits. A recommendations service only wants to know which subjects appeared. An analytics report wants a count for each title. Here is what happens when the same visits reach each screen.

~~~sequence
History|Java, SQL, Java|A List keeps positions. The first and third visit are both important even though the title is the same.
Subjects|Java, SQL|A Set keeps one entry per distinct title. A LinkedHashSet also remembers which title appeared first.
Report|Java 2, SQL 1|A Map connects a title to its count. The second Java visit updates the number for the existing key.
~~~

~~~unpack
List<String> views = new ArrayList<>();
List<String>|Interface and type|We want an ordered list of text values. The angle brackets tell the compiler what each entry should be.
views|Variable|The history screen uses this name to add and read visits.
new ArrayList<>()|Implementation|Build an empty list backed by an array. Java infers String from the left side. It can grow when visits arrive.
~~~

If you kept only the set, could you recreate the history? No. You have already lost the repeated visit. Pick your starting structure by asking which information you cannot afford to throw away.

## Start with an array

An array has a fixed number of slots. \`String[] titles = new String[3]\` creates three slots initially holding null. The first index is zero and the last is two. Reading index three fails. Adding a fourth item would require a larger array and a copy.

A collection provides an API for operations such as adding, removing and testing membership. An **interface** tells you what behavior is available. An **implementation** chooses the storage and the cost of each operation.

~~~java
import java.util.*;

class ReadingHistory {
    public static void main(String[] args) {
        List<String> views = new ArrayList<>();
        views.add("Java");
        views.add("SQL");
        views.add("Java");
        Set<String> unique = new LinkedHashSet<>(views);
        Deque<String> queue = new ArrayDeque<>(views);
        System.out.println(views.get(2));
        System.out.println(unique);
        System.out.println(queue.pollFirst());
        System.out.println(queue);
    }
}
~~~

~~~output
Java
[Java, SQL]
Java
[SQL, Java]
~~~

Look at where each print statement gets its information. \`views.get(2)\` returns Java because counting positions starts at 0. The set prints \`[Java, SQL]\` because it remembers each title’s first appearance. For the last two prints we use the history as a queue of visits to process.

\`queue.pollFirst()\` does two jobs. It returns Java, and it removes that first visit. That leaves \`[SQL, Java]\` waiting. The original \`views\` list still has all three visits. The constructor copied its entries into another container.

One revealing change is to build the queue from \`unique\` instead. The last line becomes \`[SQL]\`. The queue cannot recover visits that the set already discarded. That is a data loss bug you can create with one perfectly legal constructor call.

## What ArrayList pays for

Imagine three occupied slots with no free space. To append another entry, a resizable array occasionally allocates a larger backing array and copies the references. Most additions just fill a free slot. One growth operation can be expensive, but spreading the work across many appends gives **amortized constant time**.

Insert at index zero and every existing reference must move one position. Repeat that a million times and the total work grows roughly quadratically. LinkedList can change a few links cheaply once the desired position is found, but reaching an arbitrary index requires walking nodes. Each node also stores links and takes memory.

| Need | First choice | What to watch |
| --- | --- | --- |
| Read a page by index | ArrayList | Middle insertion shifts entries |
| Unique IDs | HashSet | Iteration order is unspecified |
| Unique IDs in first-seen order | LinkedHashSet | Extra links consume memory |
| Sorted unique values | TreeSet | Comparison decides uniqueness |
| First in, first out | ArrayDeque | No null elements |
| Highest priority first | PriorityQueue with a comparator | Iteration is not sorted |

## Removing while you read

An enhanced for loop uses an iterator to remember where it is. Removing directly from the list can invalidate that position. On a mutable list, \`views.removeIf("SQL"::equals)\` expresses the intent without modifying the list behind the iterator’s back. On a fixed-size or unmodifiable list, removal may fail altogether.

> List ka size aur backing array ki capacity alag hain. 100 ki initial capacity dene se 100 elements create nahi hote.

## Try a change

Replace LinkedHashSet with TreeSet. Insert Zebra before Java. The result is sorted even though Zebra arrived first. Now imagine titles are allowed to repeat across different editions. Deduplicating by title would silently discard valid books. Change the key to a permanent book ID before debating which set is fastest.

**Interview habit.** State what must stay ordered, whether duplicates matter, and which operation dominates. Then choose the collection. That is more useful than reciting time complexities without a workload.`,
};
