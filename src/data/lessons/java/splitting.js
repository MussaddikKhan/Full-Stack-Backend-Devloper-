export default {
  topic: "java",
  id: "splitting",
  name: "Spliterator & partitioning",
  title: "How a stream divides a list without losing a row",
  related: [],
  drills: [
    {
      id: "splitting-1",
      section: "Spliterator & partitioning",
      title: "Does trySplit() start a worker thread?",
      answer:
        "No. It partitions unread elements. A stream implementation may schedule those partitions on workers later.",
      followUp: "Can I consume both halves on one thread?",
      reply:
        "Yes. That is an excellent way to test splitting separately from scheduling.",
    },
    {
      id: "splitting-2",
      section: "Spliterator & partitioning",
      title: "What should I test for a custom file Spliterator?",
      answer:
        "Compare the full traversal with recursively split traversal for empty input, one line, odd counts and a final line without a newline. Verify no gaps, repeats or broken multibyte characters.",
      followUp: "What if a split lands inside a record?",
      reply:
        "Find a valid record boundary or decline the split. A byte offset alone may cut through a character or a quoted field.",
      scenario: true,
    },
    {
      id: "splitting-3",
      section: "Spliterator & partitioning",
      title: "Why can estimateSize() return Long.MAX_VALUE?",
      answer:
        "A source may be unbounded or unable to give a useful estimate. Java uses this value when the size is unknown or effectively unlimited.",
      followUp: "Does it mean memory for that many entries is allocated?",
      reply:
        "No. It describes knowledge of the remaining work, not reserved storage.",
    },
    {
      id: "splitting-4",
      section: "Spliterator & partitioning",
      title: "Why might a parallel stream over a linked source disappoint?",
      answer:
        "Finding or copying partitions can cost more than the calculation. Uneven work can also leave one worker busy after others finish.",
      followUp: "How would you measure it?",
      reply:
        "Compare the same operation and data with sequential and parallel traversal, include warm-up and verify identical results.",
      scenario: true,
    },
    {
      id: "splitting-5",
      section: "Spliterator & partitioning",
      title: "Can two threads call tryAdvance() on one cursor safely?",
      answer:
        "Ordinary spliterators are designed for separate ownership. Partition first and give each worker its own cursor.",
      followUp: "Would separate cursors make a shared ArrayList result safe?",
      reply:
        "No. Concurrent writes to one output list are a different issue. Accumulate into separate results and combine them.",
    },
  ],
  check: [
    "After a successful trySplit(), what happens if only the original cursor is drained?",
    0,
    ["The returned portion is missed", "It belongs to the new cursor now."],
    [
      "Every item is visited",
      "That requires draining the returned cursor too.",
    ],
    [
      "A new thread always consumes the other half",
      "The split itself schedules no work.",
    ],
  ],
  body: `A batch contains invoices A through E. Two workers should process them. If both start at A we double charge someone. If both skip the middle we miss an invoice. Who decides which rows belong to each worker?

## Visit one item or give away part of the work

An Iterator usually answers two questions with \`hasNext()\` and \`next()\`. A Spliterator can hand the next item to an action through \`tryAdvance()\`. Its other key operation offers part of the remaining work to another reader.

~~~unpack
Spliterator<String> left = right.trySplit();
Spliterator<String>|Interface|A cursor over a source of String elements with an optional ability to divide what remains.
left|New cursor|When splitting succeeds, the returned cursor owns part of the unread input. A null result means this cursor did not split.
right.trySplit()|Method call|Move a portion out of right. For an ordered source, the returned portion must be a prefix of the remaining sequence.
~~~

## Trace a split after consuming one item

~~~sequence
Start|A B C D E|tryAdvance() passes A to our action. Four remain and A must never appear in the split.
Hand off|B C|For this ArrayList implementation a split of the remaining four gives the first two to the new cursor.
Keep|D E|The original cursor continues with the rest. Reading left and then right recovers the original order.
~~~

> Socho A tum padh chuke ho. B aur C kisi aur ko de diye. Ab tumhare paas D aur E bache hain. Doosra reader kaam na kare toh B aur C result se gayab ho jayenge.

## Verify a real source

~~~java
import java.util.*;

public class SplitInvoices {
    public static void main(String[] args) throws Exception {
        List<String> items = new ArrayList<>(List.of("A","B","C","D","E"));
        Spliterator<String> right = items.spliterator();
        List<String> out = new ArrayList<>();
        right.tryAdvance(out::add);
        System.out.println(out);
        Spliterator<String> left = right.trySplit();
        if (left != null) {
            left.forEachRemaining(out::add);
        }
        right.forEachRemaining(out::add);
        System.out.println(out);
        System.out.println(items.equals(out));
        System.out.println(right.tryAdvance(out::add));
    }
}
~~~

~~~output
[A]
[A, B, C, D, E]
true
false
~~~

\`out::add\` is the action. It appends one invoice to our result. The final false means that no item was available to pass to that action. No threads were created. Splitting only decides ownership of the input.

Delete the line that drains left. With the demonstrated split, B and C disappear. \`trySplit()\` transferred those entries. The original cursor will never go back for them. Checking total size alone could miss a duplicate replacing an omitted row, so the example checks content **and order**.

## Read the flags before writing a custom source

| Characteristic | Promise | Mistake to avoid |
| --- | --- | --- |
| ORDERED | There is a defined encounter order | Splitting out random middle rows |
| SIZED | Before traversal or splitting the size estimate is exact for an unchanged source | Guessing a remote page count |
| SUBSIZED | Child splits also know their sizes | Assuming the parent size implies equal splits |
| DISTINCT | Every element is distinct by equality | Confusing different objects with different values |

Java can use these promises to skip work. For example, \`count()\` on a sized source may need no traversal. A \`peek()\` that sends messages could therefore run zero times. Keep essential actions in an explicit processing step.

A memory-backed array can split by index. A single network cursor may have to read rows to find a boundary. Returning null is legitimate when a useful split is impossible. A parallel stream cannot manufacture an efficient source.`,
};
