export default {
  topic: "java",
  id: "iteration",
  name: "Iterator & ListIterator",
  title: "Removing entries without losing your place",
  related: [],
  drills: [
    {
      id: "enumeration-cursor",
      section: "Iterator & ListIterator",
      title: "How does legacy Enumeration differ from Iterator?",
      answer:
        "Enumeration uses hasMoreElements and nextElement. Iterator uses hasNext and next, with optional remove and forEachRemaining.",
      followUp: "Is one inherently faster?",
      reply:
        "No. Representation and workload matter. Choose the supported contract before benchmarking.",
    },
    {
      id: "iteration-1",
      section: "Iterator & ListIterator",
      title: "Why can remove throw IllegalStateException?",
      answer:
        "You need a successful next before remove. A second remove for the same returned item is invalid.",
      followUp: "What if removal is unsupported altogether?",
      reply:
        "An iterator such as a snapshot iterator can throw UnsupportedOperationException.",
    },
    {
      id: "iteration-2",
      section: "Iterator & ListIterator",
      title: "Is changing an existing value a structural change?",
      answer:
        "Replacing an ArrayList slot with set usually leaves the traversal structure intact. Inserting or deleting changes it.",
      followUp: "Is set automatically safe across threads?",
      reply:
        "No. Modification counting does not provide visibility or synchronization.",
    },
    {
      id: "iteration-3",
      section: "Iterator & ListIterator",
      title: "How can I walk a list backwards without indexes?",
      answer:
        "Start listIterator(list.size()) and call previous while hasPrevious is true. Starting at the end avoids an initial next loop.",
      followUp: "Why is that useful on LinkedList?",
      reply:
        "It walks one link per step rather than searching from an end each time.",
      scenario: true,
    },
    {
      id: "iteration-4",
      section: "Iterator & ListIterator",
      title: "Is fail-safe an official iterator contract?",
      answer:
        "It is an informal label. A snapshot iterator reads one version. A weakly consistent iterator may observe some later updates.",
      followUp: "Which classes illustrate this difference?",
      reply:
        "CopyOnWriteArrayList gives snapshots and ConcurrentHashMap provides weakly consistent traversal.",
    },
  ],
  check: [
    "Which call is valid immediately after creating an iterator over a nonempty list?",
    1,
    ["remove()", "Nothing has been returned yet."],
    ["next()", "The cursor can cross the first element."],
    ["previous()", "The basic Iterator interface has no previous method."],
  ],
  body: `An import contains three expired rows in a row. A loop deletes the first and third but leaves the second behind. Start by tracing where the next read will happen.

## Follow the cursor

An indexed loop removes index 0. The old index 1 slides into index 0. The loop increments to 1, skipping the new first item. An enhanced for loop over a collection has a different hazard. It uses an Iterator, which has its own record of the next position.

\`hasNext()\` checks for more elements. \`next()\` crosses one element and returns it. On an iterator that supports removal, \`remove()\` deletes the last returned item and keeps its own position consistent.

## Filter and then insert

~~~java
import java.util.*;

public class CleanRows {
    public static void main(String[] args) throws Exception {
        List<String> rows = new ArrayList<>(List.of("x", "x", "ok"));
        Iterator<String> it = rows.iterator();
        while (it.hasNext()) {
            if ("x".equals(it.next())) it.remove();
        }
        System.out.println(rows);
        ListIterator<String> edit = rows.listIterator();
        edit.add("header");
        System.out.println(edit.next());
        System.out.println(rows);
    }
}
~~~

~~~output
[ok]
ok
[header, ok]
~~~

The first removal leaves the second x ready to read. After the second removal only ok survives. A ListIterator knows the gap before ok, so it can insert a header. A general Set iterator has no comparable positional contract.

> Pehla x hata to doosra x usi jagah aa gaya. Index bhi aage badha diya to doosra x check hi nahi hoga.

## Debug ConcurrentModificationException

On the original three-item input, replace \`it.remove()\` with \`rows.remove("x")\`. In OpenJDK ArrayList the next read detects a changed modification count. Stop on the exception, then put a breakpoint on the earlier modification. Both events can happen on the same thread.

Fail-fast detection is best effort. Some traversals end before the next check. Never depend on an exception for correctness. Use \`rows.removeIf("x"::equals)\` for this simple rule. For shared data first decide whether readers need a lock, a snapshot or a concurrent view.`,
};
