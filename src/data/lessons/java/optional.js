export default {
  topic: "java",
  id: "optional",
  name: "Optional",
  title: "Keeping missing data different from failure",
  related: [],
  drills: [
    {
      id: "optional-1",
      section: "Optional",
      title: "Why avoid calling get directly on Optional?",
      answer:
        "An empty value throws NoSuchElementException without domain context. Choose a fallback or use orElseThrow with a meaningful exception.",
      followUp: "Is isPresent followed by get always necessary?",
      reply:
        "No. map, ifPresent and orElseGet can express common paths without manual branching.",
    },
    {
      id: "optional-2",
      section: "Optional",
      title: "How can I flatten a stream of optional results?",
      answer:
        "On Java 9 and later flatMap(Optional::stream) emits one element for a present result and zero for an empty one.",
      followUp: "How would I express it on Java 8?",
      reply: "Filter by isPresent and map the remaining entries with get.",
    },
    {
      id: "optional-3",
      section: "Optional",
      title: "What happens if a mapping function returns null?",
      answer:
        "Optional.map turns a null result into empty. flatMap expects an Optional result and rejects a null container.",
      followUp: "Why can that hide a bug?",
      reply:
        "A broken mapping function can appear identical to expected absence. Validate required values.",
      scenario: true,
    },
    {
      id: "optional-4",
      section: "Optional",
      title: "Why is Optional useful as a return type?",
      answer:
        "The signature signals that no matching value is normal and prompts the caller to handle it.",
      followUp: "Does every missing collection need Optional?",
      reply:
        "An empty collection often fully expresses no results. Use a separate status if the query itself failed.",
    },
  ],
  check: [
    "Which form avoids a database fallback when a value exists?",
    0,
    ["orElseGet with a supplier", "The supplier runs only when empty."],
    ["orElse(load())", "The Java argument is evaluated first."],
    [
      "get() on every result",
      "An empty result would throw instead of loading.",
    ],
  ],
  body: `A customer may have no display name. Showing “Guest” is a valid decision. A database connection failure is different. Calling both situations empty hides outages.

## Follow the container

An Optional represents a present non-null result or an absent result. \`of\` requires a value. \`ofNullable\` converts null to empty. Use empty to represent a normal missing result. A method returning Optional should never return null itself.

Map transforms a present result. Filter keeps it only when a rule passes. FlatMap is useful when the next method already returns an Optional. It avoids wrapping an Optional inside another Optional.

## Watch an unnecessary call

~~~java
import java.util.Optional;

public class GuestName {
    static String fallback() {
        System.out.println("Loading default");
        return "Guest";
    }

    public static void main(String[] args) throws Exception {
        Optional<String> value = Optional.of("  Ana  ")
            .map(String::strip)
            .filter(s -> !s.isBlank());
        System.out.println(value.orElse(fallback()));
        System.out.println(value.orElseGet(GuestName::fallback));
        System.out.println(Optional.<String>empty().orElseGet(GuestName::fallback));
    }
}
~~~

~~~output
Loading default
Ana
Ana
Loading default
Guest
~~~

The first fallback executes because Java evaluates arguments before entering orElse. The chosen result is still Ana. The second call supplies a function to run later. With a name present it never executes. The final empty case invokes the function once.

> orElse mein method pehle chal chuka hai. orElseGet mein method tabhi chalega jab value missing hogi.

## Debug unexpected database reads

Set a breakpoint inside fallback and inspect the first caller. Replace expensive or state-changing defaults with orElseGet. When absence violates a requirement, use \`orElseThrow\` with a meaningful error. Never return a made-up successful payment to keep the pipeline moving.`,
};
