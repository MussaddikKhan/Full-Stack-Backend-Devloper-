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
        "An empty value throws NoSuchElementException without domain context. Choose a fallback or use orElseThrow() with a meaningful exception.",
      followUp: "Is isPresent() followed by get always necessary?",
      reply:
        "No. map, ifPresent() and orElseGet() can express common paths without manual branching.",
    },
    {
      id: "optional-2",
      section: "Optional",
      title: "How can I flatten a stream of optional results?",
      answer:
        "On Java 9 and later flatMap(Optional::stream) emits one element for a present result and zero for an empty one.",
      followUp: "How would I express it on Java 8?",
      reply: "Filter by isPresent() and map the remaining entries with get.",
    },
    {
      id: "optional-3",
      section: "Optional",
      title: "What happens if a mapping function returns null?",
      answer:
        "Optional.map turns a null result into empty. flatMap() expects an Optional result and rejects a null container.",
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
    ["orElseGet() with a supplier", "The supplier runs only when empty."],
    ["orElse(load())", "The Java argument is evaluated first."],
    [
      "get() on every result",
      "An empty result would throw instead of loading.",
    ],
  ],
  body: `A customer may have no display name. Showing “Guest” is a valid decision. A database connection failure is different. Calling both situations empty hides outages.

## A default that runs even when you do not need it

The customer already has a display name, Ana. Reading the default name requires a database call. You provide the default “just in case” and notice that every profile now makes the extra call. Watch when Java evaluates the argument.

~~~unpack
String name = value.orElseGet(() -> loadDefault());
value|Optional variable|This object represents either a present name or an empty result. In this example it already contains Ana.
.orElseGet|Method|Use the name if present. Only ask the supplied function for a replacement when the Optional is empty.
() -> loadDefault()|Supplier|Pass a way to load the name later. The empty parentheses mean the function requires no inputs.
~~~

Compare \`value.orElse(loadDefault())\`. Java has to calculate the argument **before** calling \`orElse()\`. The lookup runs even when the method returns Ana. This explains why a log saying “Loading default” can appear beside a perfectly good name.

## Follow the container

An Optional represents a present non-null result or an absent result. \`of\` requires a value. \`ofNullable()\` converts null to empty. Use empty to represent a normal missing result. A method returning Optional should never return null itself.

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

Each print statement asks for one name. Why do we see five lines? Two lines come from the **inside** of \`fallback()\` and tell us when that method ran.

1. \`value.orElse(fallback())\` has to calculate its argument first. “Loading default” appears. The Optional already contains Ana, so Ana is printed and the calculated default goes unused.
2. \`value.orElseGet(GuestName::fallback)\` receives a way to compute the value later. Ana is present. The function is never called, so we get one line.
3. \`Optional.empty()\` really has no name. This time the function runs, prints “Loading default” and returns Guest for the outer print statement.

With a constant such as \`"Guest"\`, preparing the default is cheap. With a remote lookup, the first version can spend time and even fail before the method discovers it already has a usable name.

> orElse() mein method pehle chal chuka hai. orElseGet() mein method tabhi chalega jab value missing hogi.

## Debug unexpected database reads

Set a breakpoint inside fallback and inspect the first caller. Replace expensive or state-changing defaults with orElseGet(). When absence violates a requirement, use \`orElseThrow()\` with a meaningful error. Never return a made-up successful payment to keep the pipeline moving.`,
};
