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
      title: "How can names that look identical fail an equals() check?",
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
      reply: "No. Use equals() for content.",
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

## How long is A😀?

A person sees two symbols. Java’s \`String\` stores a sequence of units called UTF-16 code units. The letter A uses one. This emoji needs two working together. Sending that same text as UTF-8 uses a different way of writing the numbers down.

~~~unpack
byte[] bytes = name.getBytes(StandardCharsets.UTF_8);
byte[]|Array type|A sequence of 8-bit pieces, like the pieces sent over a network.
name.getBytes|Method|Ask the String object to turn its text into bytes.
StandardCharsets.UTF_8|Encoding|Choose the rules for that conversion explicitly. The reader must use the same rules to reconstruct the text.
~~~

~~~sequence
UTF-16|1 + 2 = 3|name.length() counts code units. Cutting at index 2 leaves half the emoji.
Code points|1 + 1 = 2|The letter and this particular smile each have one Unicode number. Some visible symbols use several numbers together.
UTF-8|1 + 4 = 5|A storage limit measured in bytes must allow five bytes here. Counting visible symbols will not tell you that.
~~~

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

The three sizes answer three questions. How many UTF-16 units are in the String? 3. How many Unicode code points? 2. How many bytes does this UTF-8 message need? 5.

\`name.offsetByCodePoints(0, 2)\` advances by two complete code points and lands at UTF-16 index 3. \`name.substring(0, 3)\` gives the entire original name and the equality test prints true.

Replace \`end\` with 2. The cut falls between the emoji’s two units. Java permits that cut. Seeing a replacement symbol later can look like a network error even though the damage already happened when shortening the name.

> Screen par kitne symbols dikhe, String mein kitne code units hain aur file mein kitne bytes hain, ye teen alag sawaal hain.

## Debug unreadable imported text

Check the sender’s encoding, the raw input length and the charset passed to the reader. Decode once using the agreed charset. Re-encoding already corrupted text can lose information. Keep a tiny test with accented letters, Hindi and a supplementary code point.

For display-width limits define whether the product means bytes, code points or grapheme clusters. Code-point iteration alone does not preserve every combined user-visible symbol.`,
};
