export default {
  topic: "java",
  id: "cow",
  name: "Vector & CopyOnWriteArrayList",
  title: "What does a reader see during an edit?",
  related: [],
  drills: [
    {
      id: "cow-1",
      section: "Vector & CopyOnWriteArrayList",
      title: "Why can an iterator miss a registration without a bug?",
      answer:
        "CopyOnWriteArrayList iterators traverse the array captured at creation. The next notification can take a newer snapshot.",
      followUp: "Can the old iterator delete a listener?",
      reply: "No. Remove through the list or collect changes for later.",
    },
    {
      id: "cow-2",
      section: "Vector & CopyOnWriteArrayList",
      title: "How do I make contains followed by add safe?",
      answer:
        "Use addIfAbsent on CopyOnWriteArrayList or hold one shared lock across both calls on a synchronized list.",
      followUp: "When is a set clearer?",
      reply:
        "When membership is the only requirement and a useful ordering can be preserved.",
      scenario: true,
    },
    {
      id: "cow-3",
      section: "Vector & CopyOnWriteArrayList",
      title: "Should new code use Stack because it extends Vector?",
      answer:
        "Usually use Deque with ArrayDeque for a local stack. The narrower API directly describes push, pop and peek.",
      followUp: "What about shared stacks?",
      reply:
        "Select a concurrent deque or protect the entire rule with a lock.",
    },
    {
      id: "cow-4",
      section: "Vector & CopyOnWriteArrayList",
      title: "What does a synchronized wrapper protect?",
      answer:
        "Calls made through the wrapper use its lock. Direct use of the original list bypasses that coordination.",
      followUp: "Can I lock a different wrapper around the same list?",
      reply:
        "Independent wrappers can have different locks. Share one wrapper.",
    },
  ],
  check: [
    "After the iterator is created, a new listener joins. Which view contains it?",
    2,
    ["The old snapshot", "Its backing array stays fixed."],
    ["Neither view", "The insertion has already published a new array."],
    ["A new iterator", "It captures the updated state."],
  ],
  body: `A notification service has ten listeners. A new listener joins while a message is being sent. Does it receive that message? Decide this before choosing a thread-safe list.

## Pick a consistency rule

ArrayList has no internal synchronization. Vector synchronizes individual methods, as does a synchronized List wrapper. A check followed by a removal still involves two calls. Another thread can slip between them unless you guard the whole decision.

For a synchronized wrapper, keep one shared wrapper and synchronize on that wrapper during iteration. Avoid calling slow listeners under this lock. A listener might block every registration.

## Take a snapshot

~~~java
import java.util.concurrent.CopyOnWriteArrayList;

public class Listeners {
    public static void main(String[] args) throws Exception {
        var names = new CopyOnWriteArrayList<String>();
        names.add("A");
        var before = names.iterator();
        names.addIfAbsent("B");
        names.addIfAbsent("A");
        before.forEachRemaining(System.out::println);
        System.out.println(names);
    }
}
~~~

~~~output
A
[A, B]
~~~

The iterator holds the earlier array. A successful insertion publishes a new array for later readers. The second attempt to register A is rejected atomically by addIfAbsent. One thread is enough to demonstrate the two views without depending on scheduling.

> Iterator banate waqt jo log list mein the, us round mein unhi ko message milega. Agle round ka iterator updated list dekhega.

## Debug expensive registration

If adding thousands of listeners becomes slow, inspect allocation profiles for repeated array copies. A changing write generally copies O(n) references. Old iterators can retain earlier arrays. Batch registrations or choose a different collection when updates dominate.

Reading a known index costs O(1). Searching with \`contains\` may test every entry. A snapshot protects membership during traversal but does not freeze fields of the listeners themselves.`,
};
