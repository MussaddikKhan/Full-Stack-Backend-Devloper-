export default {
  topic: "java",
  id: "map-views",
  name: "Backed views & snapshots",
  title: "Why did editing a report delete a real order?",
  related: [],
  drills: [
    {
      id: "map-views-1",
      section: "Backed views & snapshots",
      title: "What does orders.values().remove(20) do with two equal amounts?",
      answer:
        "It removes one corresponding mapping. A value alone does not uniquely identify the order you meant.",
      followUp: "How can I remove only order A when its amount is 20?",
      reply:
        'Use orders.remove("A", 20). For a concurrent decision use an implementation with the required atomicity.',
    },
    {
      id: "map-views-2",
      section: "Backed views & snapshots",
      title: "Why did a read-only report change overnight?",
      answer:
        "An unmodifiable wrapper prevents writes through the wrapper. It can still reflect changes made through the original reference.",
      followUp: "What should a fixed audit report contain?",
      reply:
        "Take an independent snapshot at a defined point and copy the mutable fields needed for the report.",
      scenario: true,
    },
    {
      id: "map-views-3",
      section: "Backed views & snapshots",
      title: "Can I call subList(1, 3).clear() to remove a range?",
      answer:
        "Yes for a modifiable ArrayList. The sublist covers indexes 1 and 2, and clearing it removes those elements from the parent.",
      followUp: "What happens after the parent changes structurally elsewhere?",
      reply:
        "The sublist's behavior becomes undefined for those changes. Rebuild it instead of relying on a particular exception.",
    },
    {
      id: "map-views-4",
      section: "Backed views & snapshots",
      title: "Why did my snapshot still show a changed customer name?",
      answer:
        "Copying a list copied references to the same customer objects. A later edit to an object is visible through both lists.",
      followUp: "How do immutable snapshots help?",
      reply:
        "Store the name and other required values in a new immutable row at snapshot time.",
      scenario: true,
    },
    {
      id: "map-views-5",
      section: "Backed views & snapshots",
      title:
        "Why is entrySet() often clearer than iterating keys and calling get()?",
      answer:
        "Each entry already gives the matching key and value. There is no need for a second lookup or an access that may change access order.",
      followUp: "Can I keep an entry after arbitrary changes to the map?",
      reply:
        "Do not depend on that. Copy its key and value into an independent record for later use.",
    },
  ],
  check: [
    "The original map gets a new ID after the report was created. Which report keeps its original membership?",
    2,
    ["orders.keySet()", "This is the live view."],
    [
      "Collections.unmodifiableSet(orders.keySet())",
      "Writes through the wrapper are blocked but the map can still change.",
    ],
    [
      "new LinkedHashSet<>(orders.keySet())",
      "The new set owns its membership.",
    ],
  ],
  body: `An admin report needs a collection of order IDs. A developer calls \`orders.keySet()\`, removes a cancelled order from the report and discovers that the order vanished from the original map too. The word “get” in everyday English often suggests taking a copy. Collection APIs can give you a live view instead.

## Decide whether you have another container

A **backed view** has its own interface but uses the original collection as its storage. \`keySet()\` exposes keys, \`values()\` exposes values and \`entrySet()\` exposes pairs. Supported removals affect the original mappings.

~~~unpack
Set<String> ids = orders.keySet();
Set<String>|Interface|Each distinct order ID appears once.
ids|View variable|Another way of accessing the original mappings. No independent ID set has been built.
orders.keySet()|Map method|Return a live view. Removing a key from this set removes the corresponding mapping.
~~~

Adding an ID through this set is unsupported. If you give the set just a key, which value should the map attach? Create a whole mapping through \`put()\` instead.

## Try the same change through three references

~~~sequence
Map|A, B|Start with two orders. Build a live view, an unmodifiable wrapper and a separate set copy.
Remove A|B|Removing A through the live set changes the map. The read-only wrapper now shows B too.
Add C|B, C|The wrapper reflects C immediately. The earlier independent copy still holds A and B.
~~~

> Report se ek ID hatayi aur asli order bhi chala gaya. \`keySet()\` mein keys alag se store nahi hui thi. Dono jagah se tum usi map ko dekh rahe the.

## Run the accidental deletion

~~~java
import java.util.*;

public class OrderViews {
    public static void main(String[] args) throws Exception {
        Map<String, Integer> orders = new LinkedHashMap<>();
        orders.put("A", 20);
        orders.put("B", 20);
        Set<String> ids = orders.keySet();
        Set<String> readOnly = Collections.unmodifiableSet(ids);
        Set<String> report = new LinkedHashSet<>(ids);
        ids.remove("A");
        orders.put("C", 30);
        System.out.println("Source " + orders);
        System.out.println("Wrapper " + readOnly);
        System.out.println("Copy " + report);
        try {
            readOnly.remove("B");
        } catch (UnsupportedOperationException blocked) {
            System.out.println("Write rejected");
        }
        report.remove("B");
        System.out.println("B still stored " + orders.containsKey("B"));
    }
}
~~~

~~~output
Source {B=20, C=30}
Wrapper [B, C]
Copy [A, B]
Write rejected
B still stored true
~~~

The wrapper prevents writes **through that reference**. The owner can still change the underlying map. The report has independent membership. We chose a linked set so the printed order follows insertion order. A plain \`Set.copyOf(ids)\` makes an unmodifiable snapshot for non-null elements but does not promise this iteration order.

## Trace a memory problem back to a tiny page

An \`ArrayList\` containing a million orders gives a report the first ten using \`subList(0, 10)\`. A sublist is another backed view. In OpenJDK it can retain the whole parent and its array. Keeping ten visible rows in a long-lived cache may therefore keep a million orders alive.

~~~java
List<Order> page = new ArrayList<>(allOrders.subList(0, 10));
~~~

This version assumes at least ten rows. In a real page use \`Math.min(10, allOrders.size())\` for the end. The new list has independent storage, but the ten Order objects are still shared. To freeze their values, copy the needed fields into immutable report rows.`,
};
