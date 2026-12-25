export default {
  topic: "java",
  id: "recovery",
  name: "Timeouts & failures",
  title: "Handling a failed async dependency",
  related: [],
  drills: [
    {
      id: "retry-budget",
      section: "Timeouts & failures",
      title: "Should I automatically retry a failed async charge three times?",
      answer:
        "First classify the failure. An ambiguous timeout can mean the charge succeeded. Query status or retry with the same idempotency key within a bounded deadline.",
      followUp: "How do I avoid synchronized retry storms?",
      reply:
        "Use backoff with jitter and stop when the remaining budget cannot fit another attempt.",
      scenario: true,
    },
    {
      id: "recovery-1",
      section: "Timeouts & failures",
      title: "What is the difference between get and join on failure?",
      answer:
        "get exposes checked InterruptedException and ExecutionException. join commonly wraps failure in an unchecked CompletionException.",
      followUp: "What should I do if a blocking get is interrupted?",
      reply:
        "Propagate the interruption or restore the interrupt flag and stop work at an appropriate boundary.",
    },
    {
      id: "recovery-2",
      section: "Timeouts & failures",
      title: "Does cancel(true) interrupt a CompletableFuture supplier?",
      answer:
        "CompletableFuture cancellation marks exceptional completion. Its interrupt argument does not guarantee interruption of the underlying computation.",
      followUp: "How can I actually stop the work?",
      reply:
        "Use cancellation support from the underlying client, deadlines and a cooperative task protocol.",
      scenario: true,
    },
    {
      id: "recovery-3",
      section: "Timeouts & failures",
      title: "How can I test an async failure deterministically?",
      answer:
        "Create a future, attach the policy, then completeExceptionally with a chosen cause. Assert the returned stage’s result or failure.",
      followUp: "How do I test late arrival?",
      reply:
        "Try ordinary complete after the failure and verify it cannot replace the established outcome.",
    },
    {
      id: "recovery-4",
      section: "Timeouts & failures",
      title: "When might reactive streams fit better than a future?",
      answer:
        "A future models one eventual result. A stream of items with demand control may benefit from a reactive publisher.",
      followUp: "Is a reactive framework required for two independent lookups?",
      reply: "No. Future composition or bounded tasks can be sufficient.",
    },
  ],
  check: [
    "Which method observes an exception while normally preserving the failed result?",
    0,
    ["whenComplete", "A successful observer leaves the prior outcome intact."],
    [
      "exceptionally returning zero",
      "This converts the failure into a success.",
    ],
    ["thenApply", "This runs only after a normal result."],
  ],
  body: `A product page can load without recommendations. It cannot sell a product with a missing price. The same timeout must lead to different behavior depending on which dependency failed.

## Choose an explicit failure policy

Exceptionally transforms a failure into a fallback. Handle can map either success or failure to another result. WhenComplete observes the outcome and normally preserves it if the observer succeeds. A failing stage skips ordinary success transformations until recovery is defined.

## Compare a fallback and a hard failure

~~~java
import java.util.concurrent.*;

public class FailurePath {
    public static void main(String[] args) throws Exception {
        var failed = CompletableFuture.<Integer>failedFuture(
            new IllegalStateException("No price"));
        var observed = failed.whenComplete((v, ex) ->
            System.out.println(ex.getMessage()));
        try {
            observed.join();
        } catch (CompletionException ex) {
            System.out.println(ex.getCause().getClass().getSimpleName());
        }
        var optional = new CompletableFuture<String>();
        optional.completeExceptionally(new TimeoutException());
        System.out.println(optional.exceptionally(ex -> "No suggestions").join());
    }
}
~~~

~~~output
No price
IllegalStateException
No suggestions
~~~

The observer logs the price error without making it a successful price. The caller sees a CompletionException and examines its cause. The independent recommendations stage has an allowed fallback. Supplying zero as a price would have created a much worse business error.

> Tumne wait karna band kar diya. Iska matlab ye nahi ki doosre server ne payment process karna bhi band kar diya.

## Debug a timeout that leaves work running

\`future.get(200, TimeUnit.MILLISECONDS)\` bounds one caller’s wait. \`orTimeout\` completes the future exceptionally if it is still incomplete at its deadline. \`completeOnTimeout\` supplies a normal value instead. The latter two methods affect the same future, so consider other consumers before applying them.

Future completion does not guarantee that network work stopped. Configure connection and read timeouts, propagate a shared deadline and close resources. Retry only transient failures, with a bounded attempt count and remaining budget. Reuse idempotency keys for operations that may have side effects.`,
};
