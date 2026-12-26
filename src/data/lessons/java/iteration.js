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
        "Older Java APIs may return an Enumeration. Check it with hasMoreElements() and read with nextElement(). An Iterator uses hasNext() and next() and also offers forEachRemaining(). Some iterators support remove() too.",
      followUp: "Is one inherently faster?",
      reply:
        "No. Representation and workload matter. Choose the supported contract before benchmarking.",
    },
    {
      id: "iteration-1",
      section: "Iterator & ListIterator",
      title: "Why can it.remove() throw IllegalStateException?",
      answer:
        "First call it.next() to choose an entry. Calling it.remove() twice for the same returned item is invalid.",
      followUp: "What if removal is unsupported altogether?",
      reply:
        "An iterator such as a snapshot iterator can throw UnsupportedOperationException.",
    },
    {
      id: "iteration-2",
      section: "Iterator & ListIterator",
      title: "Is changing an existing value a structural change?",
      answer:
        "Replacing an ArrayList slot with list.set(index, value) usually leaves the traversal structure intact. Inserting or deleting changes it.",
      followUp: "Is list.set(index, value) automatically safe across threads?",
      reply:
        "No. Modification counting does not provide visibility or synchronization.",
    },
    {
      id: "iteration-3",
      section: "Iterator & ListIterator",
      title: "How can I walk a list backwards without indexes?",
      answer:
        "Ask the list for a cursor at the end with list.listIterator(list.size()). While cursor.hasPrevious() is true, call cursor.previous() to move left and read the element you just crossed.",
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
  body: `An import contains two expired rows followed by a good row. A loop deletes the first bad row but leaves the second behind. Start by tracing where the next read will happen.

## Watch two bad rows move

Start with \`[x, x, ok]\`. Remove index 0. The second x moves into index 0. If your loop now advances to index 1, it reads “ok” and leaves a bad row behind. Draw the positions again after every removal.

~~~unpack
Iterator<String> it = rows.iterator();
Iterator<String>|Interface|A cursor that visits one String at a time. It can keep track of the next entry even when it removes the current one.
it|Variable|Use the same cursor for checking, reading and removing.
rows.iterator()|Method call|Ask this list for a cursor positioned before the first entry.
~~~

Call \`it.hasNext()\` to check, then \`it.next()\` to read the first x. For a modifiable ArrayList, \`it.remove()\` deletes that entry and adjusts the cursor. The next read finds the second x. Calling \`it.remove()\` again before another read would throw \`IllegalStateException\`.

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

On the first pass, \`it.next()\` returns x and \`it.remove()\` deletes that same x. The next call to \`it.next()\` sees the second x. After removing it, only ok remains. This is why the first line contains one item inside brackets.

The next part starts a fresh ListIterator just before ok. Calling \`edit.add("header")\` inserts header before the cursor. Follow the gap on paper.

~~~sequence
Start|• ok|The dot represents the cursor. The next element would be ok.
Insert|header • ok|header is now behind the cursor. The next element is still ok.
Read|header ok •|edit.next() returns ok and moves the cursor forward. The list itself still has both elements.
~~~

Try \`edit.previous()\` immediately after adding the header. You will cross the new element in the opposite direction and get “header”. That is a useful check when editing a list around a cursor.

> Pehla x hata to doosra x usi jagah aa gaya. Index bhi aage badha diya to doosra x check hi nahi hoga.

## Debug ConcurrentModificationException

On the original three-item input, replace \`it.remove()\` with \`rows.remove("x")\`. In OpenJDK ArrayList the next read detects a changed modification count. Stop on the exception, then put a breakpoint on the earlier modification. Both events can happen on the same thread.

Fail-fast detection is best effort. Some traversals end before the next check. Never depend on an exception for correctness. Use \`rows.removeIf("x"::equals)\` for this simple rule. For shared data first decide whether readers need a lock, a snapshot or a concurrent view.`,
};
