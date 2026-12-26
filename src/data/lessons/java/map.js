export default {
  topic: "java",
  id: "map",
  name: "Map",
  title: "Looking up and grouping values with Map",
  related: [],
  drills: [
    {
      id: "map-1",
      section: "Map",
      title: "How can I tell absent from mapped to null?",
      answer:
        "Check containsKey() when the map allows null values. A call to map.get(key) returns null for a missing key and also for a key whose stored value is null. Only map.containsKey(key) distinguishes the two.",
      followUp: "Does getOrDefault() repair a mapped null?",
      reply: "No. The default is used when the key is absent.",
    },
    {
      id: "map-2",
      section: "Map",
      title: "Can Map values contain duplicates?",
      answer:
        "Yes. Keys identify mappings. Two keys may point to equal values or to the exact same object.",
      followUp: "How do I take an independent list of the values?",
      reply:
        "Pass map.values() to a new ArrayList. The elements themselves are still shared.",
    },
    {
      id: "map-3",
      section: "Map",
      title: "What if a merge function returns null?",
      answer:
        "Map.merge() removes the existing entry. This is useful when a count reaches zero and absent means zero.",
      followUp: "Can I pass null as the incoming value?",
      reply: "No. The value argument must be non-null.",
      scenario: true,
    },
    {
      id: "map-4",
      section: "Map",
      title: "What does map.put(key, value) return for an existing key?",
      answer:
        "It returns the previous value. A null result is ambiguous if null values are supported.",
      followUp: "How do I keep the first non-null value?",
      reply: "Use putIfAbsent(). An existing null mapping can be replaced.",
    },
  ],
  check: [
    "Which call installs an empty list only when one is needed?",
    1,
    ["getOrDefault()", "A fallback is returned without insertion."],
    [
      "computeIfAbsent()",
      "A non-null computed result is recorded for an absent or null mapping.",
    ],
    ["containsKey()", "This call only tests membership."],
  ],
  body: `A library wants to find a book by ID, count visits by title and list all borrowers of each book. Start each design by completing a sentence. Given one ___, I need ___.

## Count visits without losing the first one

Ana visits, Ali visits, then Ana returns. For the first Ana we need to create a count. For the next Ana we need to increase it. Java’s \`Map\` interface gives us a method that expresses both parts of that rule.

~~~unpack
counts.merge(name, 1, Integer::sum);
counts.merge|Method|If there is no current non-null count, use the supplied value. Otherwise combine the current count with that value.
name, 1|Key and value|Find the entry for this person and contribute one new visit.
Integer::sum|Combining function|When Ana already has 1, Java calls the equivalent of Integer.sum(1, 1). The returned 2 replaces her old count.
~~~

~~~sequence
First Ana|Ana → 1|There is no existing entry. Java stores 1 without running the combining function.
Then Ali|Ali → 1|Ali is a different key. This creates a second entry and leaves Ana alone.
Ana again|Ana → 2|The sum function runs. We have two keys but three visits. Asking for the map size answers a different question.
~~~

## Choose the key and the shape of the value

For lookup use \`Map<Integer, Book>\`. For a count use \`Map<String, Integer>\`. For many borrowers per book use \`Map<Integer, List<String>>\`. Each key has one mapping at a time, but its value may itself contain multiple entries.

A Map is separate from Collection. There are three natural ways to traverse it. Use keySet() for IDs, values for contents and entrySet() when you need both. All three are backed views.

## Build two indexes from one input

~~~java
import java.util.*;

public class BookIndex {
    public static void main(String[] args) throws Exception {
        var names = List.of("Ana", "Ali", "Ana");
        Map<String, Integer> counts = new LinkedHashMap<>();
        Map<Integer, List<String>> groups = new TreeMap<>();
        for (String name : names) {
            counts.merge(name, 1, Integer::sum);
            groups.computeIfAbsent(name.length(), k -> new ArrayList<>()).add(name);
        }
        System.out.println(counts);
        System.out.println(groups);
        counts.keySet().remove("Ali");
        System.out.println(counts);
    }
}
~~~

~~~output
{Ana=2, Ali=1}
{3=[Ana, Ali, Ana]}
{Ana=2}
~~~

The first line groups visits by **name**. For Ana the first \`counts.merge()\` stores 1 and the next adds 1 to it. Ali appears once. The LinkedHashMap prints Ana before Ali because Ana appeared first.

The second line groups the same visits by **name length**. Both names have three letters. On the first visit \`groups.computeIfAbsent(...)\` creates a list under key 3. On later visits it returns that existing list. The \`add(name)\` at the end runs every time, so both visits by Ana remain.

Finally \`counts.keySet()\` is a live view. Removing Ali from that view removes her count from the map. The group of three-letter names remains unchanged because it belongs to a different map. Print both maps after removing Ali to check this.

> Ek key par ek hi value rahegi. Agar ek naam ke saamne bahut saari IDs chahiye to value ki jagah poori list rakho.

## Debug a lost first entry

\`groups.getOrDefault(3, new ArrayList<>()).add("Ana")\` appears to work. With an empty map it adds to a temporary fallback and immediately loses it. Inspect the map size after the line. Use computeIfAbsent() when the new value must become part of the map.

For a reverse lookup, two IDs can have the same name. Simply swapping key and value with \`put()\` discards one ID. Group all IDs under their name and test a repeated name.`,
};
