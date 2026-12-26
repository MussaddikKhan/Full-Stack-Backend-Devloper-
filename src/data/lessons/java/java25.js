export default {
  topic: "java",
  id: "java25",
  name: "Java 25 & ScopedValue",
  title: "How can a request ID reach a helper and then disappear?",
  related: [],
  drills: [
    {
      id: "java25-1",
      section: "Java 25 & ScopedValue",
      title:
        "How does ScopedValue differ from ThreadLocal for request context?",
      answer:
        "A scoped binding has a defined call lifetime. It goes away when the operation exits. A ThreadLocal value can stay on a reused worker until removed or replaced.",
      followUp: "Can I update the existing scoped binding halfway through?",
      reply:
        "Create a nested binding for the smaller operation. The original value becomes visible again on exit.",
    },
    {
      id: "java25-2",
      section: "Java 25 & ScopedValue",
      title: "Why did a background task lose the request ID?",
      answer:
        "Submitting work to a general executor does not automatically transfer a scoped binding to another thread. The task may also run after the original operation returns.",
      followUp: "What is a simple fix?",
      reply:
        "Read the ID while bound and pass that specific immutable value into the task if it is appropriate to share.",
      scenario: true,
    },
    {
      id: "java25-3",
      section: "Java 25 & ScopedValue",
      title: "Does final on the key make every caller see the same ID?",
      answer:
        "No. The final field keeps the key stable. Bindings depend on the current execution context.",
      followUp: "What if I create a second key of the same type?",
      reply:
        "It is distinct. A binding for the first key does not supply a value for the second one.",
    },
    {
      id: "java25-4",
      section: "Java 25 & ScopedValue",
      title:
        "Why does java --version show 25 but my Maven project rejects ScopedValue?",
      answer:
        "The compiler used by the build may be different or the project may target an older release. Check Maven's JDK and the configured compiler release.",
      followUp: "Should I just raise the release number?",
      reply:
        "Only if the deployment runtime supports it. Otherwise keep an API that the target JDK provides.",
      scenario: true,
    },
    {
      id: "java25-5",
      section: "Java 25 & ScopedValue",
      title: "Do Java 25 compact files replace ordinary classes?",
      answer:
        "No. They make a short program easier to start. Named classes and packages still help organize larger applications.",
      followUp: "Do these examples require --enable-preview?",
      reply:
        "No. Scoped values, compact source files, module imports and flexible constructor bodies are finalized in Java 25.",
    },
  ],
  check: [
    "The audit block throws and its caller catches the error inside the outer binding. What does log() print in that catch block?",
    1,
    ["outside", "The outer block is still active."],
    ["R7", "Exiting the inner block restored its parent binding."],
    ["R7-audit", "The failing inner block has already ended."],
  ],
  jdk: 25,
  body: `A checkout creates request R7. Both the tax helper and the audit logger need that ID. Passing a parameter is the clearest starting point. But imagine ten intermediate methods that only forward it. Java 25 gives us a way to bind a value for the duration of a call and restore the previous value automatically.

## Distinguish the key from its value

A \`ScopedValue\` is a key. Declaring a key does not put a request ID inside it. Calling \`ScopedValue.where(REQUEST, "R7").run(...)\` runs a block with a binding. Methods invoked in that block on the same thread can look up the value. When the block exits, even by exception, that binding ends.

~~~unpack
static final ScopedValue<String> REQUEST = ScopedValue.newInstance();
ScopedValue<String>|Generic class|This key can be bound to a String for the duration of an operation.
REQUEST|Field|Keep a stable key that trusted helpers can use. Each request supplies its own value.
ScopedValue.newInstance()|Static factory|Create an unbound key. There is no global request ID here.
~~~

## Predict what the outer helper sees

~~~sequence
Checkout|R7|The outer block binds the key and calls log(). The helper looks up R7.
Audit|R7-audit|A nested block binds the same key to a more specific ID. The outer binding still exists underneath.
After error|R7|The inner block throws. Exiting it restores the outer binding before the catch block runs.
~~~

> Audit ke andar ID badli thi. Jaise hi audit ka block khatam hua, pehle wali ID wapas mil gayi. Exception aane par bhi yahi hua.

## Run with JDK 25

Use \`java --version\` first. This example requires **JDK 25** with no preview flag. If you have Java 17 or 21, the expected output below still lets you trace the example line by line.

~~~java
public class RequestContext {
    private static final ScopedValue<String> REQUEST = ScopedValue.newInstance();

    static void log() {
        System.out.println(REQUEST.orElse("outside"));
    }

    public static void main(String[] args) throws Exception {
        log();
        ScopedValue.where(REQUEST, "R7").run(() -> {
            log();
            try {
                ScopedValue.where(REQUEST, "R7-audit").run(() -> {
                    log();
                    throw new IllegalStateException("Audit failed");
                });
            } catch (IllegalStateException expected) {
                log();
            }
        });
        log();
    }
}
~~~

~~~output
outside
R7
R7-audit
R7
outside
~~~

The first and last calls both use the fallback. Replace \`REQUEST.orElse("outside")\` with \`REQUEST.get()\`. The very first call now throws \`NoSuchElementException\` because there is no binding yet. Use \`isBound()\` if missing context needs explicit handling.

A shared thread pool does not automatically copy this binding into arbitrary tasks. Decide which values can cross that boundary. Passing an explicit immutable ID to the submitted task is often easiest. A fixed binding also cannot make a mutable object stored inside it thread-safe.

## Recognize other Java 25 changes

**Compact source files and instance main methods** let a beginner try a small program without first studying a class declaration. Save just these three lines as \`Hello.java\` and run \`java Hello.java\` on JDK 25.

~~~java
void main() {
    IO.println("Hello");
}
~~~

**Module import declarations** allow \`import module java.base;\` to bring accessible public types from exported packages into scope. A name shared by two imported packages may need an explicit import. Imports never bypass module boundaries.

**Flexible constructor bodies** allow safe work such as checking arguments before a call to \`super(...)\`. There are restrictions on using the object before its superclass has been initialized. For example, this constructor rejects a negative amount before the parent receives it.

~~~java
class Price {
    Price(int amount) {}
}
class Ticket extends Price {
    Ticket(int amount) {
        if (amount < 0) throw new IllegalArgumentException();
        super(amount);
    }
}
~~~

These features and scoped values are final in Java 25. Structured concurrency is still a preview in that release. In an interview, name the target JDK before using a new API. A Java 17 project cannot use a feature just because your editor runs on a newer JDK.`,
};
