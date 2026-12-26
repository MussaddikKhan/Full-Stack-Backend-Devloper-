export default {
  topic: "java",
  id: "hashing",
  name: "HashMap internals",
  title: "How HashMap finds a book",
  related: ["hash", "key", "concurrent"],
  drills: [
    {
      id: "tree-ties",
      section: "HashMap internals",
      title:
        "Does a tree bin guarantee logarithmic lookup for every possible custom key?",
      answer:
        "No. Equal hashes with no useful key comparison can require searching multiple branches. Equality costs matter too.",
      followUp: "What would you change?",
      reply:
        "Choose stable keys with a well-distributed hash and test representative inputs including collisions.",
      scenario: true,
    },
    {
      id: "resize-bit",
      section: "HashMap internals",
      title: "During doubling, why can a bucket split into two positions?",
      answer:
        "Doubling a power-of-two table exposes one more index bit. An entry stays at index i or moves to i plus the old capacity depending on that bit.",
      followUp: "Does ordinary resize call each key’s hashCode() again?",
      reply:
        "OpenJDK keeps the spread hash with each entry and uses it during redistribution.",
    },
    {
      id: "hash-spread",
      section: "HashMap internals",
      title: "How does OpenJDK 17 turn a hash into a bucket index?",
      answer:
        "For non-null keys it mixes high bits into low ones with h XOR (h unsigned-shifted right by 16). For power-of-two capacity n it applies bitwise AND with n minus one.",
      followUp: "Where does null go?",
      reply:
        "Its spread hash is zero, selecting bucket zero. Other keys may share that bucket.",
    },
    {
      id: "hashing-1",
      section: "HashMap internals",
      title: "How does HashSet use hashing?",
      answer:
        "In OpenJDK a HashSet stores elements as keys in a backing HashMap with a placeholder value. An equal key represents an existing element.",
      followUp: "What does a second add return?",
      reply:
        "False when an equal element is already present. The size stays the same.",
    },
    {
      id: "hashing-2",
      section: "HashMap internals",
      scenario: true,
      title: "What if every key returns 1 from hashCode()?",
      answer:
        "Distinct keys can still be distinguished by equality, but they all crowd one bin and lookups can get much slower.",
      followUp: "Is the equals() contract violated?",
      reply:
        "A constant hash can satisfy the contract. Distribution quality and correctness are different concerns.",
    },
    {
      id: "hashing-3",
      section: "HashMap internals",
      title: "How does LinkedHashMap implement predictable order?",
      answer:
        "It links entries in an additional ordered chain. Normal insertion order and optional access order are both possible.",
      followUp: "Could this form a small LRU cache?",
      reply:
        "Yes, using access order and an eviction policy. You still need concurrency, expiry and size rules for a production cache.",
    },
    {
      id: "hashing-4",
      section: "HashMap internals",
      title: "How does TreeMap choose a matching key?",
      answer:
        "It orders keys with a comparator or their natural order. Comparison returning zero identifies the same key for the tree.",
      followUp: "When is that helpful?",
      reply:
        "Sorted ranges, nearest-key operations and ordered iteration. Typical lookups take logarithmic time.",
    },
    {
      id: "hashing-5",
      section: "HashMap internals",
      title: "Why does ConcurrentHashMap reject null values?",
      answer:
        "A null lookup unambiguously indicates absence at that observation. In concurrent code a separate containsKey() check can race with another writer.",
      followUp: "How can I record a known miss?",
      reply:
        "Use a deliberate value representing absence, with an appropriate expiry rule.",
    },
    {
      id: "hashing-6",
      section: "HashMap internals",
      scenario: true,
      title:
        "Two threads update per-book view counts. Is map.get(key) followed by map.put(key, count) safe on ConcurrentHashMap?",
      answer:
        "Each operation is safe on its own but both threads can read the same old count. Use merge(id, 1, Integer::sum) to update one mapping atomically.",
      followUp: "Can this protect totals across a cluster?",
      reply:
        "No. Each process has its own map. Decide whether approximate per-node metrics or a shared authoritative update is required.",
    },
  ],
  body: `A library has 100,000 books. A student supplies ID 42. Scanning every book until the IDs match works, but that makes the lookup cost grow with the catalog. A map lets us organize the data around the lookup we actually perform.

## How can a brand-new key find an old book?

Imagine you stored Java under a key representing book 7. Later the web server receives another request for ID 7. It creates a fresh key object. Expecting it to be the exact same object as yesterday’s key would break almost every lookup.

~~~unpack
String title = books.get(new Key(7));
String title|Result|The value associated with the matching key. HashMap can return null for a missing entry or a stored null.
books.get|Method|Use the key’s hash to narrow the search, then look for a matching key in that part of the map.
new Key(7)|Search object|A newly created key. It can find the original entry when equality uses the ID and equal keys have matching hash codes.
~~~

~~~sequence
Request|ID 7|The key describes the book we want. Its hash code helps choose where to look.
Bucket|7 and 8|Different keys can land in the same bucket. This example forces a collision, so a bucket alone cannot identify the book.
Compare|Java|Compare candidate keys. The key equal to 7 wins. A search for 8 reaches the same bucket but returns SQL.
~~~

## Start with the public API

~~~java
Map<Integer, String> titles = new HashMap<>();
titles.put(42, "Java");
titles.put(18, "SQL");
String previous = titles.put(42, "Java 17");
System.out.println(previous);
System.out.println(titles.size());
System.out.println(titles.get(42));
~~~

The last put uses an existing key, so it returns the previous title Java. The size stays two. The new value for 42 is Java 17. HashMap allows a null key and null values, so a null result from get can mean either absence or an explicit null mapping. Use \`containsKey()\` when the distinction matters.

## A lookup, step by step

~~~flow
Key|Book 42|The map needs a stable key. Integer 42 has a predictable hash code. A custom BookKey can implement its own.
Hash|Spread bits|OpenJDK mixes high bits into low bits. Equal keys must supply equal hash codes for this to work.
Bucket|Choose a slot|For a table of length 16 the mask is 15. With small integer hashes 42 and 26 both select slot 10.
Equality|Find the entry|The map checks the stored hash and key identity or equality to distinguish candidates. A matching key gives the stored value.
~~~

A bucket is one slot in an internal array. Two different keys can land in the same slot. That is a **collision**. It does not mean one book overwrites the other. A bucket can keep several entries. For a familiar OpenJDK implementation, short chains are linked entries and sufficiently crowded bins may become trees.

With well-distributed keys, get and put are expected constant time, written O(1). That describes the average amount of work as data grows. A poor hash function, expensive equality check or occasional resize changes the cost.

## Capacity, load and resize

The usual default load factor is 0.75. With a 16-slot table the ordinary size threshold is 12. Inserting the thirteenth distinct key normally triggers growth to 32 slots. Some entries stay at their old index while others move. Existing values are still associated with the same logical keys.

A typical OpenJDK 17 treeification threshold constant is 8 and the minimum table capacity is 64. A small table may resize first. Avoid promising that every eighth insertion always creates a tree. Implementation details help explain performance, but the Map contract is what application code can rely on.

## Reproduce a disappearing key

~~~java
var key = new ArrayList<>(List.of("Pune"));
var map = new HashMap<List<String>, Integer>();
map.put(key, 7);
key.add("Karad");
System.out.println(map.size());
System.out.println(map.get(key));
~~~

Size can still be one while lookup fails. The list’s contents changed its hash after insertion. A later lookup uses the new hash but the entry was indexed using the old one. A map cannot maintain its guarantees when a key’s equality changes this way.

> Address badal diya, par parcel purane address par hi pada hai. Map ko key ke andar ki mutation ki notification nahi milti.

## Choose the boundary

Use an immutable ID key and keep mutable metadata in the value. If several threads update a shared map, use appropriate concurrent operations. A concurrent map does not automatically make a mutable list inside it safe. And a map inside one JVM cannot enforce uniqueness across two servers. For a permanent book ID, keep the unique rule in the database too.

## Watch two keys share a bucket

Reduce the program to two keys and one replacement. Keep their hashes identical on purpose. Watch the size after each put.

~~~java
import java.util.*;

public class Collision {
    record Key(int id) {
        @Override public int hashCode() { return 3; }
    }

    public static void main(String[] args) throws Exception {
        var books = new HashMap<Key, String>();
        books.put(new Key(7), "Java");
        books.put(new Key(8), "SQL");
        System.out.println(books.put(new Key(7), "Java 17"));
        System.out.println(books.size());
        System.out.println(books.get(new Key(8)));
    }
}
~~~

~~~output
Java
2
SQL
~~~

The first printed title, Java, looks like an old result. It is supposed to be old. \`books.put(new Key(7), "Java 17")\` installs the new title and **returns the previous one**. Print \`books.get(new Key(7))\` on the following line and you will see Java 17.

There are still only two keys. Both were sent to the same bucket by our deliberately bad hash function. The record’s equality check keeps 7 separate from 8, so replacing 7 leaves the last lookup for 8 returning SQL.

Delete the artificial \`hashCode()\` override for a real key. The answer stays the same, but Java can usually skip many unrelated candidates. A correct output alone cannot prove that lookup is fast.`,
};
