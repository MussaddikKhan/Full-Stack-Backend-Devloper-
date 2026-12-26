export default {
  topic: "java",
  id: "grouping",
  name: "Collectors & flatMap()",
  title: "Flatten, group and resolve duplicate keys",
  related: [],
  drills: [
    {
      id: "grouping-1",
      section: "Collectors & flatMap()",
      title: "When would groupingBy() be clearer than toMap()?",
      answer:
        "When a key naturally groups many elements or needs a downstream calculation. Use toMap() for one final value with a clear collision rule.",
      followUp: "How could groupingBy() produce units instead of counts?",
      reply:
        "Use Collectors.summingInt(Line::units) as the downstream collector.",
    },
    {
      id: "grouping-2",
      section: "Collectors & flatMap()",
      title: "How does partitioningBy() differ from groupingBy()?",
      answer:
        "It divides input by one predicate and provides true and false partitions, including an empty side.",
      followUp: "What about an empty grouped result?",
      reply: "Ordinary groupingBy() creates entries only for encountered keys.",
    },
    {
      id: "grouping-3",
      section: "Collectors & flatMap()",
      title: "Why did a report change order after switching collectors?",
      answer:
        "Default map collectors need not preserve encounter order. Select a LinkedHashMap supplier for sequential first-seen order or TreeMap for sorted keys.",
      followUp: "Does sorting the stream force a HashMap to iterate in order?",
      reply: "No. The destination structure determines traversal.",
      scenario: true,
    },
    {
      id: "grouping-4",
      section: "Collectors & flatMap()",
      title: "Can I reuse the same stream for both reports?",
      answer:
        "A stream is single-use. A second terminal operation can throw IllegalStateException.",
      followUp: "How can I avoid storing a huge intermediate list?",
      reply:
        "Aggregate into a combined summary in one pass or reopen a repeatable source.",
    },
  ],
  check: [
    "Two pen lines contain 2 and 3 units. What does counting() return for pen?",
    1,
    ["5", "That is the sum of quantities."],
    ["2", "Counting measures the number of lines."],
    ["1", "There is one key but two lines."],
  ],
  body: `Each order contains multiple lines. A warehouse needs total units per product. Counting orders and counting units give different numbers. Decide what one stream element represents after every stage.

## Count lines or count pens?

Order one contains two pens and a book. Order two contains three pens. How many orders contain a pen? Two. How many pens should we pack? Five. Both answers can come from the same data, so check the unit you are counting.

~~~unpack
var lines = orders.stream().flatMap(List::stream).toList();
orders.stream()|Outer stream|Each item here is an entire order, represented by its list of lines. There are two such lists.
.flatMap(List::stream)|Method call|Open each order into a stream of lines and pass those lines along one after another.
.toList()|Final operation|Collect the three individual lines into one list. There are still only two product names.
~~~

~~~sequence
Open orders|2 lists|The first list has two lines. The second has one. Adding list sizes gives three lines.
Read lines|Pen, book, pen|The lines have quantities 2, 1 and 3. Counting each line once gives two pen lines.
Group by item|5 pens|For the pen group, add 2 and 3. For the book group keep 1. A warehouse needs the sum of units.
~~~

## Flatten exactly one level

With \`map(List::stream)\`, each inner list becomes a stream and you get a stream of streams. With \`flatMap(List::stream)\`, the output elements are individual order lines. Now the grouping key and the quantity both live on the same element.

## Resolve repeated products

~~~java
import java.util.*;
import java.util.stream.Collectors;

public class OrderLines {
    record Line(String sku, int units) {}

    public static void main(String[] args) throws Exception {
        var orders = List.of(
            List.of(new Line("pen", 2), new Line("book", 1)),
            List.of(new Line("pen", 3)));
        var lines = orders.stream().flatMap(List::stream).toList();
        var totals = lines.stream().collect(Collectors.toMap(
            Line::sku, Line::units, Integer::sum, TreeMap::new));
        var occurrences = lines.stream().collect(Collectors.groupingBy(
            Line::sku, TreeMap::new, Collectors.counting()));
        System.out.println(totals);
        System.out.println(occurrences);
    }
}
~~~

~~~output
{book=1, pen=5}
{book=1, pen=2}
~~~

Both collectors read the same three lines. \`Collectors.toMap()\` needs to know what to do when it encounters a second pen. The combining function \`Integer::sum\` adds the existing 2 and the incoming 3. That makes the first result five pens and one book.

The second collector puts both pen lines in the same group and \`Collectors.counting()\` counts the lines. It has no reason to read their quantities, so the answer is two. \`TreeMap::new\` is why book appears before pen in both results.

Add another pen line to the first order. The number of pen lines now becomes three even though only two **orders** contain pens. To count orders containing pens, check each order for a pen before flattening, or carry the order ID through and count distinct order IDs.

> Pen do lines mein hai, par total paanch pen hain. Count aur sum ka selection report ke sawaal se karo.

## Debug duplicate key failures

Try \`Collectors.toMap(Line::sku, Line::units)\`. The second pen throws IllegalStateException because no merge rule was supplied. Inspect both conflicting entries. If duplicates mean double billing, rejecting the input is correct. If they are separate order lines, add the quantities. If the report needs each entry, keep a list per key.

A collector has a supplier for an empty container, an accumulator for one item, a combiner for partial results and a finisher to produce the return value. A broken combiner may stay invisible in sequential tests.`,
};
