export default {
  topic: "java",
  id: "immutability",
  name: "Immutability & copying",
  title: "Protecting a receipt from later edits",
  related: [],
  drills: [
    {
      id: "immutable-builder",
      section: "Immutability & copying",
      title:
        "When a builder is reused, how do I keep the first receipt unchanged?",
      answer:
        "Validate on build and snapshot mutable inputs into the new receipt. Never expose the builder’s working collections.",
      followUp: "What would a regression test do?",
      reply:
        "Build once, edit the builder, build again and verify both results independently.",
      scenario: true,
    },
    {
      id: "immutability-1",
      section: "Immutability & copying",
      title: "Is a record automatically deeply immutable?",
      answer:
        "No. Its component fields are final but their contents may change. Inspect the whole reachable graph.",
      followUp: "What if it stores a byte array?",
      reply:
        "Copy on input and output and define content equality explicitly if required.",
    },
    {
      id: "immutability-2",
      section: "Immutability & copying",
      title: "How does immutability help a shared cache?",
      answer:
        "A reader cannot corrupt the cached object for another caller. Stable equality also makes a value useful as a key.",
      followUp: "Does this protect the map itself?",
      reply:
        "No. Publishing and replacing cache entries still require an appropriate map or coordination.",
      scenario: true,
    },
    {
      id: "immutability-3",
      section: "Immutability & copying",
      title: "How is Object.clone different from a copy constructor?",
      answer:
        "Object.clone normally performs a field-wise shallow copy and uses the Cloneable marker. A copy constructor can validate, transform and copy selected fields explicitly.",
      followUp: "Who declares clone?",
      reply: "Object declares the protected method. Cloneable is a marker.",
    },
    {
      id: "immutability-4",
      section: "Immutability & copying",
      title: "What does a persistent collection save?",
      answer:
        "It can share unchanged immutable nodes between versions while allowing an updated version to be created.",
      followUp: "What is the trade-off?",
      reply:
        "Extra structures and retained older versions can cost memory. Measure against simple copies.",
    },
  ],
  check: [
    "What happens to an unmodifiable view after the original list is cleared?",
    0,
    ["It becomes empty", "The view reads through to the same backing list."],
    ["Its entries remain", "That is the snapshot behavior."],
    [
      "The original clear must throw",
      "The restriction applies to calls through the view.",
    ],
  ],
  body: `A successful purchase produces a receipt. The customer empties the cart and the receipt changes. The receipt field was final. What exactly did final protect?

## Trace every path into the object

A final reference cannot be reassigned after initialization. It can still point at a mutable list. If the caller retains that list, even a private field can change indirectly. Copy mutable inputs when accepting them and avoid handing mutable internals back out.

An unmodifiable view prevents edits through the view while continuing to reflect the source. A snapshot preserves membership at one instant. A deep copy goes further by copying the mutable elements too.

## Freeze membership and values

~~~java
import java.util.*;

public class ReceiptCopy {
    record Line(String item, int count) {}
    record Receipt(List<Line> lines) {
        Receipt { lines = List.copyOf(lines); }
    }

    public static void main(String[] args) throws Exception {
        List<Line> cart = new ArrayList<>();
        cart.add(new Line("Tea", 2));
        var view = Collections.unmodifiableList(cart);
        var paid = new Receipt(cart);
        cart.clear();
        System.out.println(view.size());
        System.out.println(paid.lines().size());
        System.out.println(paid.lines().get(0).item());
    }
}
~~~

~~~output
0
1
Tea
~~~

The view follows the cart to zero entries. The snapshot retains one Line. The line contains an immutable String and an int. That is why copying just the list is sufficient here. With mutable line objects, map each to an immutable value first.

> Final se list ka reference fix hua. Cart clear karne par receipt bhi badal jaaye to check karo ki dono jagah ek hi list to nahi pakdi hui hai.

## Debug an accidental back door

Replace List.copyOf with Collections.unmodifiableList. The final get now fails after clear. Break at construction and inspect who owns the backing list. Restore the snapshot and test both mutation paths, changing the original input and attempting to change the returned value.

For arrays, copy at construction and on access. For a builder, validate and snapshot in build so later builder edits cannot reach previous results. Prevent subclasses from overriding accessors to expose surprising mutable behavior.`,
};
