export default {
  topic: "java",
  id: "resources",
  name: "Resource cleanup",
  title: "Which exception survives when close fails?",
  related: [],
  drills: [
    {
      id: "multi-catch",
      section: "Resource cleanup",
      title:
        "Why can’t a multi-catch combine IOException and FileNotFoundException?",
      answer:
        "The second already extends IOException. Alternatives cannot be related by subclassing.",
      followUp: "How do I handle missing files separately?",
      reply:
        "Catch FileNotFoundException first and then catch the wider IOException.",
    },
    {
      id: "resources-1",
      section: "Resource cleanup",
      title: "What sits above Error and Exception?",
      answer:
        "Throwable is their common superclass. RuntimeException and Error families are unchecked. Other checked failures must be handled or declared.",
      followUp: "Should a service catch every Throwable?",
      reply:
        "Usually no. Serious runtime errors may leave the process unable to recover safely.",
    },
    {
      id: "resources-2",
      section: "Resource cleanup",
      title: "How do Closeable and AutoCloseable differ?",
      answer:
        "Closeable extends AutoCloseable, narrows close failures to IOException and requires repeated closes to have no effect. AutoCloseable allows a broader exception contract.",
      followUp: "Which one does try-with-resources require?",
      reply: "AutoCloseable is sufficient.",
    },
    {
      id: "resources-3",
      section: "Resource cleanup",
      title: "If the second resource fails to open, does the first leak?",
      answer:
        "A successfully initialized first resource is closed as control leaves the resource declaration. The second resource was never registered successfully.",
      followUp: "What if that first close also fails?",
      reply:
        "The initialization error remains primary and the close failure is suppressed.",
      scenario: true,
    },
    {
      id: "resources-4",
      section: "Resource cleanup",
      title: "Is finally guaranteed to run in all circumstances?",
      answer:
        "It normally runs on return or exception as control exits the try. Abrupt process termination or an execution that never exits the block can prevent it.",
      followUp: "Can try appear without catch?",
      reply:
        "Yes. A plain try can have finally, and try-with-resources can stand on its own.",
    },
    {
      id: "resources-5",
      section: "Resource cleanup",
      title: "How do throw and throws differ?",
      answer:
        "Throw transfers control with an actual Throwable object. Throws declares possible failures in a method signature.",
      followUp: "Can I rethrow the original exception?",
      reply:
        "Yes. Throw the caught reference to preserve the original trace, or wrap it as the cause when adding meaning.",
    },
  ],
  check: [
    "Both the body and close throw in try-with-resources. Which one normally reaches catch as primary?",
    0,
    [
      "The body failure",
      "The later close failure is available through getSuppressed.",
    ],
    [
      "The close failure",
      "A manual throwing finally could mask the original, but this construct preserves it.",
    ],
    ["No exception", "Automatic cleanup does not swallow failures."],
  ],
  body: `A file writer reports that the disk is full. While unwinding the operation, closing the writer also fails. If you report only the final failure, the original clue disappears.

## Separate three relationships

A thrown exception interrupts ordinary execution and travels up the call stack. A cause explains why a new exception was created. A suppressed exception records an additional failure while another one was already being propagated.

Try-with-resources registers each successfully created AutoCloseable. On exit, Java closes them in reverse order, which is useful when the second resource depends on the first.

## Run three failures at once

~~~java
public class CleanupOrder {
    record Handle(String name) implements AutoCloseable {
        @Override public void close() throws Exception {
            throw new Exception("close " + name);
        }
    }

    public static void main(String[] args) throws Exception {
        try (var file = new Handle("file");
             var buffer = new Handle("buffer")) {
            throw new Exception("write failed");
        } catch (Exception failure) {
            System.out.println(failure.getMessage());
            for (Throwable extra : failure.getSuppressed()) {
                System.out.println(extra.getMessage());
            }
        }
    }
}
~~~

~~~output
write failed
close buffer
close file
~~~

The body throws first. Buffer closes before file. Both close exceptions stay attached to the body failure. Remove the throw from the body and run again. Now the buffer exception becomes primary and the file exception is suppressed.

> Pehli galti write mein hui thi. Close bhi fail hua, lekin diagnosis shuru write se karoge. Baaki failures getSuppressed mein milenge.

## Debug a finally block that hides failures

A return or throw inside finally can replace a pending result or failure. Avoid control flow that exits finally unexpectedly. For resources prefer try-with-resources. For a lock use a carefully paired unlock in finally after successful acquisition.

Catch narrower exceptions before broad ones. In a multi-catch, alternatives must not be subclasses of one another. Preserve the cause when the boundary needs another exception type and choose checked exceptions when callers are expected to make a recovery decision.`,
};
