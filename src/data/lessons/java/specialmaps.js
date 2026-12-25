export default {
  topic: "java",
  id: "specialmaps",
  name: "EnumMap, identity & weak keys",
  title: "When a normal map has the wrong key rule",
  related: [],
  drills: [
    {
      id: "specialmaps-1",
      section: "EnumMap, identity & weak keys",
      title: "Why did an identity test with two literals show one key?",
      answer:
        "Equal string literals are interned. They can refer to one object. Construct distinct objects when demonstrating identity.",
      followUp: "Should I use identity for customer IDs?",
      reply: "No. Two requests can carry equal IDs in different objects.",
      scenario: true,
    },
    {
      id: "specialmaps-2",
      section: "EnumMap, identity & weak keys",
      title: "Does EnumMap allow null?",
      answer: "Null keys are rejected. Null values are allowed.",
      followUp: "Why pass State.class?",
      reply:
        "An empty map still needs to know the enum universe it represents.",
    },
    {
      id: "specialmaps-3",
      section: "EnumMap, identity & weak keys",
      title: "Can a WeakHashMap lose an entry while no one calls remove?",
      answer:
        "Yes. Collection of the key can lead to automatic removal. The timing is unpredictable.",
      followUp: "Is WeakHashMap thread-safe?",
      reply: "No. Coordinate concurrent access separately.",
    },
    {
      id: "specialmaps-4",
      section: "EnumMap, identity & weak keys",
      title: "How does Hashtable compare with HashMap?",
      answer:
        "Hashtable is a legacy synchronized map rejecting null keys and values. HashMap permits null and has no built-in thread synchronization.",
      followUp: "Are two Hashtable calls one atomic decision?",
      reply:
        "No. Coordinate the complete decision or use a suitable atomic map operation.",
    },
  ],
  check: [
    "Two distinct String objects contain equal text. Which structure keeps two keys?",
    1,
    ["HashMap", "String equality merges the key."],
    ["IdentityHashMap", "Separate references remain distinct."],
    ["TreeMap with natural order", "The strings compare as zero."],
  ],
  body: `Two distinct objects may carry the same text. That is one name for a phone book but two nodes in an object graph. Before changing map implementation, decide what should count as the same key and how long the key should live.

## Compare identity with value

HashMap uses equality and hashes. IdentityHashMap compares references with \`==\`. It is useful for tracking visited objects during a graph copy where equal content must not merge separate nodes. It deliberately differs from ordinary Map equality semantics.

## Count two objects and two states

~~~java
import java.util.*;

public class KeyRules {
    enum State { NEW, SENT }

    public static void main(String[] args) throws Exception {
        String a = new String("receipt");
        String b = new String("receipt");
        Map<String, Integer> regular = new HashMap<>();
        Map<String, Integer> identity = new IdentityHashMap<>();
        for (String key : List.of(a, b)) {
            regular.put(key, 1);
            identity.put(key, 1);
        }
        System.out.println(regular.size());
        System.out.println(identity.size());
        var counts = new EnumMap<State, Integer>(State.class);
        counts.put(State.SENT, 1);
        counts.put(State.NEW, 3);
        System.out.println(counts);
    }
}
~~~

~~~output
1
2
{NEW=3, SENT=1}
~~~

Both names have equal content but new created distinct objects. EnumMap works with a single enum type, using its finite set of constants to index storage. Traversal follows declaration order.

## Debug a weak cache that never shrinks

WeakHashMap uses weak keys. A key with no remaining strong path may be collected, so a mapping may disappear later. The value is normally held strongly. If the value contains its own key, the path map → value → key keeps it alive. Draw that path before blaming the collector.

Do not design sessions, payments or time-based expiry around garbage collection. Use explicit lifetimes and bounded storage. Calling System.gc cannot promise the time a mapping disappears.`,
};
