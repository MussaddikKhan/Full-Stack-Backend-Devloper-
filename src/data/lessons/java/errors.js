export default {
  topic: "java",
  id: "errors",
  name: "Exceptions & resources",
  title: "Handling failures without hiding them",
  related: ["exceptions", "suppressed", "throw"],
  drills: [
    {
      id: "errors-1",
      section: "Exceptions & resources",
      title: "What happens if finally returns after try already returned?",
      answer:
        "The finally return replaces the pending return. It can even suppress a pending exception.",
      followUp: "How should cleanup be written?",
      reply:
        "Avoid returning from finally. Use try-with-resources for AutoCloseable resources.",
    },
    {
      id: "errors-2",
      section: "Exceptions & resources",
      title: "Is finally absolutely guaranteed to run?",
      answer:
        "It runs when Java leaves the protected block through ordinary control flow or an exception. Abrupt process termination can prevent it.",
      followUp: "Can I rely on it to record a payment?",
      reply:
        "No. Use durable storage and crash recovery for business-critical changes.",
    },
    {
      id: "errors-3",
      section: "Exceptions & resources",
      title: "When is a custom exception useful?",
      answer:
        "When callers need to distinguish a meaningful failure such as LoanLimitExceeded without parsing a message.",
      followUp: "Should an HTTP status live in every domain exception?",
      reply:
        "Usually a separate API handler maps a domain error to an HTTP response. That keeps the same rule usable in a batch job.",
    },
    {
      id: "errors-4",
      section: "Exceptions & resources",
      scenario: true,
      title: "Why can a catch block break cancellation?",
      answer:
        "Catching InterruptedException and continuing may consume the signal that a task should stop.",
      followUp: "What do you do instead?",
      reply:
        "Propagate interruption if possible. Otherwise restore the interrupt flag and finish or exit according to the task’s cancellation contract.",
    },
  ],
  body: `A student tries to borrow a book. Sometimes the book is already out. Sometimes the database is unavailable. Returning “book missing” for both would tell the student a lie and send the engineer looking in the wrong place.

## Follow the call stack

Think of the controller calling a borrowing service, which calls a repository. Each caller pauses until the next method returns. When the repository throws an exception, normal execution stops there. Java searches this method and then its callers for a matching catch block. As it leaves a try statement, associated cleanup runs.

~~~flow
Controller|Request|The API receives a borrowing request. It should translate the outcome into an HTTP response.
Service|Rules|The service checks the member and calls the repository. It can distinguish an unavailable copy from a failed lookup.
Repository|Lookup|A database timeout interrupts the query. No successful result is available to interpret.
Handler|Response|A boundary handler can record a request ID and report temporary unavailability without exposing private details.
~~~

## Checked and unchecked

Throwable is the common parent. Error covers serious conditions such as exhausting memory. Exception is the branch you usually work with. RuntimeException and its children, together with Error and its children, are unchecked. Other throwable types are checked. For checked failures the compiler requires a suitable catch or declaration.

For example, reading a file may throw IOException. A low-level parser may have no idea whether another file exists. Let the caller choose. A negative loan duration is an invalid argument and can be rejected immediately. Checked versus unchecked is a language rule. Recoverability depends on the operation.

## Let Java close resources

~~~java
static String header(java.nio.file.Path file)
        throws java.io.IOException {
    try (var reader = java.nio.file.Files.newBufferedReader(file)) {
        String line = reader.readLine();
        if (line == null) throw new IllegalArgumentException("Empty file");
        return line;
    }
}
~~~

Run three mental tests. A normal file returns the first line after closing the reader. An empty file throws the explicit exception and closes the reader. A missing file may fail before a reader exists. Resources that opened successfully are closed in reverse order.

If reading fails and closing also fails, try-with-resources keeps the read failure primary. You can inspect \`getSuppressed()\` to see the cleanup failure. A carelessly written finally block throwing another error could hide the original cause.

## Decide who can recover

Catching Exception and returning an empty list makes an outage look like a valid empty catalog. Instead, distinguish expected absence, invalid requests and infrastructure trouble. Add useful context to an exception when crossing layers and keep the cause. Record a stack trace once where the failure is handled, excluding credentials and sensitive data.

> Catch likhne se problem solve nahi hoti. Pucho ki is jagah par main kya meaningful action le sakta hoon.

Try changing the method to return “missing” for every IOException. Now disconnect the storage volume. How would the caller distinguish one missing file from a system-wide outage? That is the cost of losing the original signal.

## Run a checked failure without touching disk

Read two inputs using the same method. A checked exception forces the caller to decide where to handle an empty file.

~~~java
import java.io.*;

public class ReadHeader {
    static String header(String data) throws IOException {
        try (var reader = new BufferedReader(new StringReader(data))) {
            String first = reader.readLine();
            if (first == null) throw new EOFException("Missing header");
            return first;
        }
    }

    public static void main(String[] args) throws Exception {
        for (String input : new String[]{"title\\nJava", ""}) {
            try {
                System.out.println(header(input));
            } catch (EOFException ex) {
                System.out.println(ex.getMessage());
            }
        }
    }
}
~~~

~~~output
title
Missing header
~~~

The empty input throws EOFException. The resource closes before the caller catches it. Replace the empty string with a single newline. Now readLine returns an empty string. Decide whether a blank header also violates your requirements.`,
};
