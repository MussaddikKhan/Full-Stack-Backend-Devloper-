export default {
  topic: "java",
  id: "unicode",
  name: "Unicode & encoding",
  title: "Why one symbol can have length two",
  related: [],
  drills: [
    {
      id: "password-lifetime",
      section: "Unicode & encoding",
      title: "Why do password APIs sometimes use char arrays?",
      answer:
        "A caller can overwrite an array after use in a finally block. A String cannot be cleared directly and may remain reachable longer.",
      followUp: "Is clearing one array a guarantee?",
      reply:
        "No. Other copies can exist. Avoid unnecessary conversions and never log secrets.",
    },
    {
      id: "unicode-1",
      section: "Unicode & encoding",
      title: "Do compact strings change the meaning of length?",
      answer:
        "No. Modern OpenJDK can store Latin-1 text more compactly while preserving UTF-16 indexing semantics.",
      followUp: "Can I estimate heap use with length times two?",
      reply:
        "Only as a rough historical intuition. Object headers, storage format, sharing and alignment matter.",
    },
    {
      id: "unicode-2",
      section: "Unicode & encoding",
      title: "How can names that look identical fail equals?",
      answer:
        "A composed character and a base letter plus combining mark can display alike with different code units.",
      followUp: "What can normalize them?",
      reply:
        "Use java.text.Normalizer with a chosen form such as NFC if the domain defines them as equivalent.",
      scenario: true,
    },
    {
      id: "unicode-3",
      section: "Unicode & encoding",
      title: "What does Locale change?",
      answer:
        "Language and region conventions influence case conversion, dates and number formatting. Locale does not specify a file’s byte encoding.",
      followUp: "How do I lowercase a protocol identifier?",
      reply:
        "Use Locale.ROOT if the protocol requires locale-independent casing.",
    },
    {
      id: "unicode-4",
      section: "Unicode & encoding",
      title: "How do interning and string deduplication differ?",
      answer:
        "Interning returns a canonical String reference. A collector feature such as G1 string deduplication may share internal storage between distinct strings.",
      followUp: "Can deduplication make reference comparison correct?",
      reply: "No. Use equals for content.",
    },
  ],
  check: [
    "For A followed by one supplementary emoji, what does length count?",
    1,
    ["Two bytes", "Byte count depends on the encoding."],
    [
      "Three UTF-16 units",
      "One for A and two for the supplementary code point.",
    ],
    ["Two UTF-16 units", "That is the number of code points here."],
  ],
  body: `A customer enters a name containing an emoji. Your length check counts three characters for what appears to be two. The database and the browser may be measuring different things.

## Separate bytes, code units and code points

A byte is a storage unit. A charset specifies how text becomes bytes. Java String indexes address UTF-16 code units. A code point identifies a Unicode value. Some code points need two UTF-16 units called a surrogate pair. A user-visible symbol can even combine multiple code points.

## Count one value three ways

~~~java
import java.nio.charset.StandardCharsets;

public class TextSize {
    public static void main(String[] args) throws Exception {
        String name = "A\\uD83D\\uDE00";  // A followed by a smiling face
        byte[] bytes = name.getBytes(StandardCharsets.UTF_8);
        System.out.println(name.length());
        System.out.println(name.codePointCount(0, name.length()));
        System.out.println(bytes.length);
        int end = name.offsetByCodePoints(0, 2);
        System.out.println(name.substring(0, end).equals(name));
    }
}
~~~

~~~output
3
2
5
true
~~~

A uses one unit and one UTF-8 byte. The emoji uses two units and four UTF-8 bytes. The last line uses a code-point boundary. Cutting at index two instead would leave half of a pair.

> Screen par kitne symbols dikhe, String mein kitne code units hain aur file mein kitne bytes hain, ye teen alag sawaal hain.

## Debug unreadable imported text

Check the sender’s encoding, the raw input length and the charset passed to the reader. Decode once using the agreed charset. Re-encoding already corrupted text can lose information. Keep a tiny test with accented letters, Hindi and a supplementary code point.

For display-width limits define whether the product means bytes, code points or grapheme clusters. Code-point iteration alone does not preserve every combined user-visible symbol.`,
};
