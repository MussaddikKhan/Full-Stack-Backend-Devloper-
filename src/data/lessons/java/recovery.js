export default {
  topic: "java",
  id: "recovery",
  name: "Timeouts & failures",
  title: "Did the payment fail, or did we stop waiting?",
  related: [],
  drills: [
    {
      id: "retry-budget",
      section: "Timeouts & failures",
      title: "Should I retry a timed-out charge three times?",
      answer:
        "A timeout only tells me the reply missed my deadline. I keep the payment pending and look up the original attempt. If the provider supports safe repeats, I retry a temporary failure using the same idempotency key. I stop on a decline or when the time limit is reached.",
      followUp: "How do you keep thousands of clients from retrying together?",
      reply:
        "Wait a little longer after each failure and add a small random delay. One client might wait 110 ms and another 143 ms. This is backoff with jitter. It spreads the work across time and gives the service a chance to recover.",
      scenario: true,
    },
    {
      id: "recovery-1",
      section: "Timeouts & failures",
      title:
        "How do future.get() and future.join() report a failed calculation?",
      answer:
        "For a CompletableFuture whose task throws IllegalStateException, future.get() reports a checked ExecutionException. I catch it or declare it. The call can also throw InterruptedException if my wait is interrupted. For the same task, future.join() throws an unchecked CompletionException. I inspect e.getCause() to find the original error in either case.",
      followUp: "Is that the same as worker.join() on a Thread?",
      reply:
        "No. The Thread method waits for that worker to end, returns no result and can throw InterruptedException. If the worker crashes, its error is handled on the worker’s side. The caller does not receive it through worker.join().",
    },
    {
      id: "recovery-2",
      section: "Timeouts & failures",
      title: "Does future.cancel(true) stop an ongoing bank request?",
      answer:
        "For a CompletableFuture, cancellation changes the outcome seen by readers. The true argument has no effect on interrupting its running task. A direct read of the cancelled future throws CancellationException. The bank request may still be running.",
      followUp: "How could I stop unnecessary work?",
      reply:
        "Use the client’s cancellation mechanism if it has one and set a deadline on the actual request. For work you control, check a stop signal between pieces of work. Still check the bank’s record before sending any new charge.",
      scenario: true,
    },
    {
      id: "recovery-3",
      section: "Timeouts & failures",
      title: "How can I test a failure without making a real service go down?",
      answer:
        'Return CompletableFuture.failedFuture(new IllegalStateException("declined")) from a fake payment client. Let the real error handler process it. Assert that the screen shows a failure and no receipt was issued. The test needs neither a network call nor a sleep.',
      followUp: "How would you test a late success?",
      reply:
        "Give the fake client an unfinished future. Trigger the caller’s timeout with a controllable timer. Then use future.complete(520) to deliver the late response. Check that the app reconciles the original payment once and never starts a second charge.",
    },
    {
      id: "recovery-4",
      section: "Timeouts & failures",
      title: "When would a stream of results fit better than a future?",
      answer:
        "One payment receipt arrives once. A CompletableFuture fits that job. A price feed can deliver hundreds of updates over time. A stream lets the consumer receive each update without asking for a new future for each one.",
      followUp: "What happens if the screen is slower than the feed?",
      reply:
        "A reactive subscriber can request only as many items as it is ready to process. This control is called backpressure. A price screen might keep the latest price, but a payment ledger must keep every transaction.",
    },
  ],
  check: [
    "A calculation throws IllegalStateException. Which call usually wraps it in CompletionException?",
    1,
    [
      "worker.join()",
      "This is a Thread method. It waits for worker to stop and has no return value.",
    ],
    [
      "future.join()",
      "On this CompletableFuture, the unchecked CompletionException wraps the task failure. Use getCause() to see it.",
    ],
    [
      "future.get()",
      "For this failure, get() throws a checked ExecutionException.",
    ],
  ],
  body: `You tap **Pay ₹520**. A spinner turns for three seconds and the app says “Request timed out”. Then your bank sends a debit message. Before writing a retry loop, we need to separate three things. The payment, the Java object that will hold the reply, and the thread waiting for that reply.

## One name, two different jobs

Start by looking to the **left of the dot**. A variable called \`worker\` might hold a \`Thread\`. A variable called \`future\` might hold a \`CompletableFuture<Integer>\`. Both objects have a method named \`join()\`. Their jobs are different.

~~~unpack
int amount = future.join();
int amount|Result|If the calculation succeeds, Java takes its Integer result and stores the number in amount.
future|Object reference|This variable points to a CompletableFuture<Integer>. Think of it as a place where a number or a failure will arrive.
.join()|Method call|Wait for this future to finish if needed. The empty parentheses mean that the caller supplies no arguments.
~~~

Try the three calls below. Turn the failure off first. Then switch it back on and compare what reaches the caller.

~~~waiting
~~~

\`worker.join()\` waits for the **thread to end**. It returns \`void\`, which means there is no result to store. A worker that throws an uncaught exception can still end. Waiting for it does not rethrow its error in the waiting thread.

\`future.get()\` and \`future.join()\` both wait for a **result**. A worker in a pool might finish this calculation and keep running for another hour. Waiting for that worker to end would mean waiting for the wrong thing.

## Catch the same failure twice

Suppose the payment provider explicitly reports “card declined”. We can create a future that already contains the error. This lets us study the reporting rules without a bank account, a network or a race between threads.

~~~java
import java.util.concurrent.*;

public class FailurePath {
    public static void main(String[] args) throws InterruptedException {
        CompletableFuture<Integer> future = CompletableFuture.failedFuture(
            new IllegalStateException("card declined"));

        try {
            System.out.println(future.get());
        } catch (ExecutionException e) {
            System.out.println("get: " + e.getCause().getMessage());
        }

        try {
            System.out.println(future.join());
        } catch (CompletionException e) {
            System.out.println("join: " + e.getCause().getMessage());
        }

        String message = future.thenApply(n -> "Paid " + n)
            .exceptionally(error -> "Payment needs attention")
            .join();
        System.out.println(message);
    }
}
~~~

~~~output
get: card declined
join: card declined
Payment needs attention
~~~

The first call wraps the original error in \`ExecutionException\`. This is a **checked exception**. Java checks at compile time that you catch it or let your method declare it. The caller could also be interrupted while waiting. That explains \`throws InterruptedException\` on \`main()\`.

The second call wraps the same failure in \`CompletionException\`. This one is **unchecked**. Remove the second \`try\` and its \`catch\`, leaving the print statement. The code compiles, but the exception now escapes and you never see the final message. Both wrappers keep the original problem. Call \`e.getCause()\` to find it.

The last chain creates a new future. A failed payment skips \`thenApply()\`, so no “Paid” message is produced. \`exceptionally()\` supplies a safe message for the screen. The original future stays failed. Returning a fake amount of zero here would make a failure look like a successful free order.

If the same screen needs to format both outcomes, \`future.handle((value, error) -> error == null ? "Paid " + value : "Check payment")\` receives either result. Keep this display decision separate from whether the bank recorded a charge.

## Put a limit on waiting

~~~java
int amount = future.get(3, TimeUnit.SECONDS);
~~~

Imagine the bank **has yet to reply**. If three seconds pass first, this call throws \`TimeoutException\`. The caller needs to handle it along with interruption and execution failure. The same future can still receive an answer later.

Compare that with \`future.orTimeout(3, TimeUnit.SECONDS)\`. If the deadline wins, this method makes the future itself finish with an error. Other callers sharing that object also see the failure. For optional content, \`completeOnTimeout()\` can supply a normal fallback value on that same future. An empty recommendations list might be fine. An invented successful charge would be dangerous. None of these choices proves the bank stopped working. Give the network client its own time limits too.

~~~sequence
0 seconds|Send #42|Save payment attempt 42 and send its unique key to the provider. Show “pending” while waiting.
3 seconds|Still pending|The screen stopped waiting. The bank may have received the request even if its reply was lost. Keep the original key.
4 seconds|Paid once|Ask the provider for the status of attempt 42. If it was paid, record the receipt and show it. A second charge would have been a bug.
~~~

## Decide what to do with the error

For a decline, tell the customer to use another payment method. Repeating the exact same request will rarely help. For a lost response, first look up the original attempt. An **idempotency key** is a unique name for one intended payment. If the provider promises to recognise that key on retries, reuse it for that payment. A new purchase needs a new key.

A temporary outage can affect thousands of payments. If everyone retries in precisely one second, the recovering bank gets hit again all at once. Wait longer after each failure, for example 100 ms and then 200 ms. Engineers call this **backoff**. Add a little randomness, say 0 to 50 ms, so clients spread out. That extra variation is **jitter**. Stop when the remaining time cannot cover another attempt and its wait.

## Debug without hiding the cause

Use \`future.whenComplete((value, error) -> log(value, error))\` to observe the outcome. Here \`log\` stands for your own logging method. If it returns normally, the next stage keeps the original success or failure. Record the attempt ID, time spent and cause. Leave card details out of logs.

If \`future.get()\` throws \`InterruptedException\`, the **waiting thread** received a request to stop waiting. Let the exception travel to its caller when possible. If the method cannot declare it, restore the signal with \`Thread.currentThread().interrupt()\` and leave the work safely. Starting another payment in that catch block would ignore the request to stop.`,
};
