export default {
  topic: "java",
  id: "treemap",
  name: "TreeMap & ranges",
  title: "Selecting a price by threshold",
  related: [],
  drills: [
    {
      id: "treemap-1",
      section: "TreeMap & ranges",
      title: "How does ceilingEntry() differ from higherEntry()?",
      answer:
        "Ceiling includes an equal key. Higher finds the next strictly greater key. Both return null if no candidate exists.",
      followUp: "How do I get the threshold alone?",
      reply: "Use ceilingKey() or higherKey().",
    },
    {
      id: "treemap-2",
      section: "TreeMap & ranges",
      title: "How do headMap() and tailMap() split a sorted map?",
      answer:
        "The ordinary headMap(k) contains keys below k and tailMap(k) starts at k inclusive. NavigableMap also offers explicit inclusivity flags.",
      followUp: "Are these snapshots?",
      reply: "No. The range views are backed by the map.",
    },
    {
      id: "treemap-3",
      section: "TreeMap & ranges",
      title: "Can I change the price via floorEntry().setValue()?",
      answer:
        "TreeMap navigation returns snapshots of mappings which do not support setValue(). Use put with the selected key.",
      followUp: "How do I avoid a concurrent change between lookup and write?",
      reply:
        "Guard both operations together or publish immutable tariff snapshots.",
      scenario: true,
    },
    {
      id: "treemap-4",
      section: "TreeMap & ranges",
      title: "When would a hash lookup be simpler?",
      answer:
        "When every request specifies an exact key and order or neighboring keys are irrelevant.",
      followUp: "What if I need ordered concurrent updates?",
      reply:
        "Consider ConcurrentSkipListMap and still check compound operation requirements.",
    },
  ],
  check: [
    "Which threshold applies to 500 when thresholds are inclusive?",
    0,
    ["floorKey(500)", "The exact match is eligible."],
    ["lowerKey(500)", "This excludes 500."],
    ["higherKey(500)", "That selects a later band."],
  ],
  body: `Delivery costs ₹50 below ₹500, ₹20 from ₹500 and nothing from ₹1,000. A basket worth ₹730 has no exact key. Its price follows the largest threshold that it has reached.

## Choose the fee for ₹749

Write the delivery rules as starting points. Orders from ₹0 cost ₹50 to deliver. From ₹500 the fee is ₹20. From ₹1,000 delivery is free. We want the last starting point that the basket has already reached.

~~~unpack
var band = fees.floorEntry(749);
var band|Result|A map entry containing both the qualifying starting price and its delivery fee. A search below all keys would give null.
fees.floorEntry|Method|In this sorted map, find the largest key that is less than or equal to the basket total.
749|Lookup amount|There is no key 749. The chosen key is 500. Its value, the fee to display, is 20.
~~~

Change the basket to exactly 500. \`fees.floorEntry(500)\` keeps the customer in the discounted band. \`fees.lowerEntry(500)\` skips the exact match and would charge ₹50. Always test a pricing rule at its threshold.

## Model the boundaries

A NavigableMap adds neighbor queries to sorted keys. TreeMap implements it with a balanced red-black tree. Each comparison rules out part of the remaining search. Reading or updating a key uses logarithmic time.

Store the lower bound of each band. Choose floorEntry() to include the threshold itself. A strict lowerEntry() would incorrectly charge ₹50 at exactly ₹500.

## Run the boundary cases

~~~java
import java.util.*;

public class DeliveryBands {
    public static void main(String[] args) throws Exception {
        NavigableMap<Integer, Integer> fees = new TreeMap<>();
        fees.put(1000, 0);
        fees.put(0, 50);
        fees.put(500, 20);
        for (int total : new int[]{499, 500, 730, 1000}) {
            System.out.println(fees.floorEntry(total).getValue());
        }
        System.out.println(fees.subMap(0, true, 1000, false));
        System.out.println(fees.descendingKeySet());
    }
}
~~~

~~~output
50
20
20
0
{0=50, 500=20}
[1000, 500, 0]
~~~

Read the four printed fees by first finding the starting price of each band.

| Basket | Greatest qualifying key | Fee |
| --- | --- | --- |
| 499 | 0 | 50 |
| 500 | 500 | 20 |
| 730 | 500 | 20 |
| 1,000 | 1,000 | 0 |

\`fees.subMap(0, true, 1000, false)\` includes the starting key 0 and excludes the ending key 1000. That leaves two entries. Finally \`fees.descendingKeySet()\` shows all three keys in reverse order. The first key inserted into the program was 1000, but the map’s comparison rule determines its position.

Try a negative basket. No key is small enough, so \`floorEntry()\` gives null. Reject a negative total before asking for its fee, or a later \`getValue()\` call will hide the real input problem behind NullPointerException.

## Debug the unexpected null

Add −1 to the input. No threshold is low enough so floorEntry() returns null and getValue() fails. Stop on the lookup and inspect the total and firstKey(). Reject invalid amounts before lookup. Also validate that a newly loaded tariff includes its zero band.

For money with fractional amounts store integer minor units or use BigDecimal consistently. Round once at a defined business boundary.`,
};
