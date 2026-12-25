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
        "Check containsKey if null is allowed. get alone returns null for both cases.",
      followUp: "Does getOrDefault repair a mapped null?",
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
        "Map.merge removes the existing entry. This is useful when a count reaches zero and absent means zero.",
      followUp: "Can I pass null as the incoming value?",
      reply: "No. The value argument must be non-null.",
      scenario: true,
    },
    {
      id: "map-4",
      section: "Map",
      title: "What does put return when replacing a key?",
      answer:
        "It returns the previous value. A null result is ambiguous if null values are supported.",
      followUp: "How do I keep the first non-null value?",
      reply: "Use putIfAbsent. An existing null mapping can be replaced.",
    },
  ],
  check: [
    "Which call installs an empty list only when one is needed?",
    1,
    ["getOrDefault", "A fallback is returned without insertion."],
    [
      "computeIfAbsent",
      "A non-null computed result is recorded for an absent or null mapping.",
    ],
    ["containsKey", "This call only tests membership."],
  ],
  body: `A library wants to find a book by ID, count visits by title and list all borrowers of each book. Start each design by completing a sentence. Given one ___, I need ___.

## Choose the key and the shape of the value

For lookup use \`Map<Integer, Book>\`. For a count use \`Map<String, Integer>\`. For many borrowers per book use \`Map<Integer, List<String>>\`. Each key has one mapping at a time, but its value may itself contain multiple entries.

A Map is separate from Collection. There are three natural ways to traverse it. Use keySet for IDs, values for contents and entrySet when you need both. All three are backed views.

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

The first merge stores 1. The second Ana already has 1 so the function receives old and incoming values and returns 2. The groups map creates one list for length three. Every visit appends to that same list. Removing Ali from the key view removes the underlying mapping.

> Ek key par ek hi value rahegi. Agar ek naam ke saamne bahut saari IDs chahiye to value ki jagah poori list rakho.

## Debug a lost first entry

\`groups.getOrDefault(3, new ArrayList<>()).add("Ana")\` appears to work. With an empty map it adds to a temporary fallback and immediately loses it. Inspect the map size after the line. Use computeIfAbsent when the new value must become part of the map.

For a reverse lookup, two IDs can have the same name. Simply swapping key and value with put discards one ID. Group all IDs under their name and test a repeated name.`,
};
