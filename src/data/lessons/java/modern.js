export default {
  topic: "java",
  id: "modern",
  name: "Java 8 to 21",
  title: "Choosing features by Java version",
  related: ["sealed", "record", "virtual"],
  drills: [
    {
      id: "java-upgrade",
      section: "Java 8 to 21",
      title:
        "Why does an old MaxPermSize option no longer control metadata memory?",
      answer:
        "Java 8 removed PermGen. Modern HotSpot uses native metaspace for class metadata.",
      followUp: "What should I measure before setting MaxMetaspaceSize?",
      reply:
        "Class counts, retained class loaders, redeploy behavior and the total process memory budget.",
      scenario: true,
    },
    {
      id: "modern-1",
      section: "Java 8 to 21",
      title: "What changed in switch expressions?",
      answer:
        "They produce a value and arrow cases avoid accidental fall-through. A block can use yield to supply a value.",
      followUp: "Can Java 8 compile the arrow switch?",
      reply:
        "No. Use a traditional switch statement or equivalent conditions for that target.",
    },
    {
      id: "modern-2",
      section: "Java 8 to 21",
      title: "Can I use var for a class field?",
      answer:
        "No. Ordinary local variable inference needs an initializer that supplies enough type information. Class fields need declared types.",
      followUp: "Can var be initialized with null alone?",
      reply:
        "No. A null literal alone cannot tell the compiler the intended reference type.",
    },
    {
      id: "modern-3",
      section: "Java 8 to 21",
      scenario: true,
      title:
        "Why did a Java 17 build pass locally but fail on a Java 8 production image?",
      answer:
        "The output class format or referenced APIs may exceed the deployed version. Check source, compiler target, dependencies and actual runtime.",
      followUp: "Is changing only the class-file target enough?",
      reply:
        "It can leave references to newer APIs. Use an appropriate release target and verify on the deployment runtime.",
    },
    {
      id: "modern-4",
      section: "Java 8 to 21",
      title: "How is a record different from a normal data class?",
      answer:
        "A record declares its data components explicitly and gets value semantics, accessors and construction from those components. It is final and can implement interfaces.",
      followUp: "Is it a portable JPA entity?",
      reply:
        "Generally no. Portable JPA entities need features such as a no-argument constructor and non-final class. Records are useful DTO projections.",
    },
  ],
  body: `A recruiter says the assessment runs on Java 8. You write a perfectly good stream pipeline and the judge reports that toList() does not exist. Knowing the idea and knowing the available library are two separate skills.

## Why working code fails on the exam server

You build a list of passing scores on a recent JDK. The exam machine uses Java 8. It understands streams but reports “cannot find symbol” at \`toList()\`. That particular method arrived in Java 16. You can keep the rest of your calculation.

~~~unpack
List<Integer> passed = scores.stream().filter(n -> n >= 40).collect(Collectors.toList());
scores.stream()|Source|Create a stream over a list of scores. Java 8 supports this part.
.filter(n -> n >= 40)|Selection|Keep a score of exactly 40 and everything above it.
.collect(Collectors.toList())|Terminal operation|Gather the survivors using the collector available in Java 8. Import java.util.stream.Collectors.
~~~

For \`[39, 40, 80]\` you get \`[40, 80]\`. If you need to append later, choose \`Collectors.toCollection(ArrayList::new)\`. A newer shorthand and an older form can produce the same printed list while offering different guarantees about changing it.

## Keep a release map

| Target | Tools you can rely on in that release |
| --- | --- |
| Java 8 | Lambdas, streams, java.time, Optional, CompletableFuture |
| Java 11 | Local var from Java 10, HTTP Client, String.isBlank(), Files.readString() |
| Java 17 | Final records, sealed classes, switch expressions, instanceof patterns, Stream.toList() |
| Java 21 | Final virtual threads, record patterns and pattern matching for switch |

The rows list features available by each target. For example, records were finalized in 16, so they are safe to use in 17. Preview features require explicit flags and can change. In an interview ask for the target before you start typing.

## Translate the same operation

~~~java
// Java 8
List<String> names = users.stream()
    .map(User::name)
    .collect(Collectors.toCollection(ArrayList::new));

// Java 17, if callers only need to read
var snapshot = users.stream().map(User::name).toList();
~~~

The first line chooses a mutable ArrayList. The second returns an unmodifiable list. If the next line appends a default user, changing the implementation has changed behavior. The local \`var\` asks the compiler to infer a type. It does not make the variable dynamically typed.

## Model known outcomes

~~~java
sealed interface Result permits Paid, Declined {}
record Paid(String receiptId) implements Result {}
record Declined(String reason) implements Result {}
~~~

Both outcomes carry different information. A success should have a receipt, and a decline should explain why. This avoids a single response where either field might be null and callers must guess valid combinations. Constructors must still validate meaningful values.

On Java 17, \`if (result instanceof Paid p)\` makes the typed variable p available on the successful path. Java 21 can switch directly over a sealed family. Exhaustive handling forces a useful discussion when someone introduces a third result such as Pending.

## Upgrade a real service

Pin the build target and run tests on the target runtime. Review dependencies before changing language features. For example, a move from Spring Boot 2 to 3 can require Jakarta package names and library upgrades alongside a newer Java baseline. Keep the runtime migration separate from changing business behavior wherever possible.

> Interview mein version puchhna weakness nahi hai. Java 8 ke judge par Java 17 ka solution compile hi nahi hoga.

Take the earlier title counter. Replace var with BufferedReader and isBlank() with a consciously chosen Java 8 whitespace test. Explain why trim().isEmpty() and isBlank() can disagree on some Unicode input.

## Check exhaustiveness on Java 17

A switch expression must produce a result for every possible input in its domain. Exhaustive enum switches can catch missing cases during a rebuild.

~~~java
public class OrderStatus {
    enum Status { NEW, PAID }
    static String label(Status state) {
        return switch (state) {
            case NEW -> "Awaiting payment";
            case PAID -> "Send receipt";
        };
    }

    public static void main(String[] args) throws Exception {
        System.out.println(label(Status.PAID));
    }
}
~~~

~~~output
Send receipt
~~~

\`Status.PAID\` is one of the two named choices in the enum. The method uses \`switch\` as an expression, which means the chosen branch produces a value. PAID selects “Send receipt”. \`return\` sends that text back to the print statement.

Now add REFUNDED to the enum and rebuild. The compiler asks what the switch should return for this new state. Give it an explicit branch such as \`case REFUNDED -> "Show refund";\`. A catch-all default would have let the new state slip through unnoticed.

On a Java 8 compiler the issue is earlier. This switch expression syntax is unavailable. Use an ordinary switch statement with a return in each case. Test the same inputs under the version your interviewer specified.`,
};
