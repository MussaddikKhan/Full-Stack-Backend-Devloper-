export default {
  topic: "java",
  id: "arraylist",
  name: "ArrayList",
  title: "How ArrayList grows and shifts elements",
  related: [],
  drills: [
    {
      id: "arraylist-1",
      section: "ArrayList",
      title: "How would you describe ArrayList in an interview?",
      answer:
        "It keeps an ordered sequence in a resizable array. I get constant-time index access and cheap average appends. A middle insert may move the entire suffix.",
      followUp: "What gets copied during growth?",
      reply:
        "References to existing objects. Mutating a shared element is visible through either reference.",
    },
    {
      id: "arraylist-2",
      section: "ArrayList",
      title: "My list is empty but memory stays high after a big import. Why?",
      answer:
        "clear releases element references in the current ArrayList implementation but keeps its backing storage. Inspect which arrays are retained and whether other owners still hold the books.",
      followUp: "How would you release unused slots?",
      reply:
        "For long-lived lists that will stay small, trimToSize or replace the list if ownership permits. Repeated trimming before growth wastes copies.",
      scenario: true,
    },
    {
      id: "arraylist-3",
      section: "ArrayList",
      title: "What does RandomAccess mean?",
      answer:
        "It is a marker interface. Algorithms can recognize lists with fast positional reads and choose an indexed loop.",
      followUp: "Does it make a search constant time?",
      reply:
        "No. Finding a value without its position can still inspect every entry.",
    },
    {
      id: "arraylist-4",
      section: "ArrayList",
      title: "Which remove call deletes the number 50?",
      answer:
        "With a List of Integer, remove(Integer.valueOf(50)) requests a value match. Passing the int 50 requests index 50.",
      followUp:
        "How can I remove every occurrence safely including on a list with nulls?",
      reply: "Use removeIf(Integer.valueOf(50)::equals) on a mutable list.",
      scenario: true,
    },
    {
      id: "arraylist-5",
      section: "ArrayList",
      title: "Can I read ArrayList capacity using size() or length?",
      answer:
        "No. The public API exposes size and lets you request capacity. It provides no capacity getter.",
      followUp: "Should I depend on a 1.5 growth factor?",
      reply:
        "No. That is a common implementation choice and can change between versions.",
    },
    {
      id: "arraylist-6",
      section: "ArrayList",
      title:
        "Two request threads append to the same list. Is pre-sizing enough?",
      answer:
        "No. They still race on size and writes. Even without growth one add may overwrite the other.",
      followUp: "How would you merge parallel results?",
      reply:
        "Give each task its own result and combine after joining. If sharing is required, choose synchronization for the whole operation.",
      scenario: true,
    },
    {
      id: "arraylist-7",
      section: "ArrayList",
      title: "How expensive is cloning an ArrayList?",
      answer:
        "A shallow clone copies the slots for the current elements. This takes linear time and space in the number of entries.",
      followUp: "How could a shallow copy still leak changes?",
      reply:
        "Changing a mutable element through the clone changes that same object in the original.",
    },
    {
      id: "arraylist-8",
      section: "ArrayList",
      title:
        "How would you return the first ten items without retaining a huge list?",
      answer:
        "Copy the subList into a new ArrayList. The small view alone can keep the entire parent storage reachable.",
      followUp: "What if there are only three items?",
      reply: "Use Math.min(10, list.size()) as the exclusive end.",
      scenario: true,
    },
    {
      id: "arraylist-9",
      section: "ArrayList",
      title: "Can adding null change the size?",
      answer:
        "Yes. Null is a valid entry in ArrayList. The size counter separates an occupied null from an unused slot.",
      followUp: "What does indexOf(null) return?",
      reply: "The first matching position or minus one when absent.",
    },
    {
      id: "arraylist-10",
      section: "ArrayList",
      title: "Should I allocate a million slots from a client supplied limit?",
      answer:
        "Validate and cap the limit first. An untrusted value can request excessive allocation before any records arrive.",
      followUp: "How would you handle very large exports?",
      reply:
        "Read bounded pages, write each page and release it. Avoid keeping the entire export in one list.",
      scenario: true,
    },
  ],
  check: [
    "After new ArrayList<>(8) followed by ensureCapacity(20), what does get(0) do?",
    1,
    ["Returns null", "No entry was inserted, even a null one."],
    [
      "Throws IndexOutOfBoundsException",
      "The size is still zero. Capacity only reserves storage.",
    ],
    ["Returns 0", "Zero is neither a stored value nor a valid position here."],
  ],
  body: `An API reserves space for 100 results. Its first call to set(0, book) crashes. How can a list with space for a hundred books have no position zero? Draw the slots once and the answer becomes obvious.

## Separate size from capacity

An ArrayList is a small object that keeps a reference to an array. Each occupied slot holds an element reference. **Capacity** counts available slots in that array. **Size** counts entries the caller can access. A stored null still counts as an entry.

\`new ArrayList<String>(3)\` reserves room for three references. Size starts at zero. \`add("A")\` writes into the first free slot and increases size. \`set(0, "B")\` replaces that entry. It leaves size alone.

~~~slots
~~~

> Capacity matlab kitni kursiyan rakhi hain. Size matlab abhi list mein kitni entries hain. Pehli entry banane ke liye add karo.

## Why an occasional slow append is normal

An array cannot stretch. When full, the list allocates a bigger array and copies the old references across. Both arrays may briefly need memory. Each book itself stays where it was. After switching the backing reference, the old array can become eligible for garbage collection.

OpenJDK 17 usually grows a nonempty backing array by roughly half, subject to the required minimum and size limits. A default empty list typically allocates ten slots on its first ordinary add. Neither number is a List guarantee.

Imagine doubling for easier maths. Copies at sizes 1, 2, 4 and 8 cost 15 moves across 16 appends. The total stays proportional to the number of appends under geometric growth. That is why we call an append **amortized O(1)** even though an individual resize costs O(n).

## Run a page of results

~~~java
import java.util.ArrayList;

public class PageResults {
    public static void main(String[] args) throws Exception {
        ArrayList<Integer> ids = new ArrayList<>(3);
        System.out.println(ids.size());
        ids.add(10);
        ids.add(30);
        ids.add(1, 20);
        System.out.println(ids);
        ids.add(40);
        System.out.println(ids.remove(1));
        System.out.println(ids.remove(Integer.valueOf(30)));
        System.out.println(ids);
        ids.clear();
        System.out.println(ids.size());
    }
}
~~~

~~~output
0
[10, 20, 30]
20
true
[10, 40]
0
~~~

After 10 and 30, the insertion shifts 30 one place to the right. The fourth add needs more space. The first remove takes an int, so it removes the element at position 1. The second passes an Integer object and searches for a matching value. The compiler selects which method to call from the argument type.

## Price the actual workload

| Operation | Work | Why |
|---|---|---|
| get or set by valid index | O(1) | Locate one slot |
| contains or indexOf | O(n) worst case | May compare every entry |
| add at the front | O(n) | Shift all entries |
| remove last by index | O(1) | Clear the end slot |
| remove first by index | O(n) | Shift the remaining entries left |

Removing from the front until empty moves roughly n × (n−1) / 2 references. For 10,000 entries that is 49,995,000 moves. Use an ArrayDeque for a queue. For filtering an ArrayList in place, prefer \`removeIf\` over many individual middle removals.

## Debug the first failing line

Insert \`ids.set(0, 10);\` immediately after construction. Run again. Find \`IndexOutOfBoundsException\` and the PageResults line below it. Set a breakpoint there and inspect \`ids.size()\` and the requested index. Zero fails the rule \`0 <= index && index < size\`. Replace set with add, then remove the original first add so you do not introduce a duplicate.

\`ensureCapacity(100)\` would still leave size at zero. If you need to fill positions out of order, start with real entries using \`new ArrayList<>(Collections.nCopies(100, 0))\`. Avoid repeating a single mutable object this way. Every entry would point at that same object.`,
};
