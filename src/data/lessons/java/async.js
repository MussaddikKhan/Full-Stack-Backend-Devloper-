export default {
  topic: "java",
  id: "async",
  name: "Executors & futures",
  title: "Why two calls can take 300 ms instead of 500",
  related: ["futures", "virtual", "parallel", "price-service"],
  drills: [
    {
      id: "async-1",
      section: "Executors & futures",
      title:
        "What is the difference between future.get() and future.join() on a CompletableFuture?",
      answer:
        "Both return the result when the work succeeds. With future.get() I have to handle or declare interruption and execution failure. I can also give it a time limit. The future.join() method has no timed overload and reports ordinary task failures with an unchecked CompletionException.",
      followUp: "Would worker.join() return the price too?",
      reply:
        "If worker is a Thread, worker.join() waits for that thread to finish and returns void. A completed task can have a price ready while its pool thread is still alive.",
    },
    {
      id: "async-2",
      section: "Executors & futures",
      title:
        "Where does CompletableFuture.supplyAsync() run without an executor argument?",
      answer:
        "It normally uses the shared ForkJoinPool.commonPool(). When the common pool cannot provide at least two threads, the default implementation can create a new thread for each task. I avoid relying on a specific thread name.",
      followUp: "Why pass workers explicitly?",
      reply:
        "If ten slow network calls occupy the shared pool, unrelated tasks may also wait. A separate pool lets me choose how many of these calls can run and monitor their queue.",
    },
    {
      id: "async-3",
      section: "Executors & futures",
      scenario: true,
      title:
        "What if the price fails before base.thenCombine() can add the fee?",
      answer:
        "The addition requires two successful results. A failure prevents the combining function from running. The combined future completes exceptionally and may still wait for the other input to finish.",
      followUp: "Does that cancel the other request?",
      reply:
        "No. The other request may be running or may already have finished. Give each request its own deadline and arrange cancellation separately if the client supports it.",
    },
    {
      id: "async-4",
      section: "Executors & futures",
      title: "How do workers.shutdown() and workers.shutdownNow() differ?",
      answer:
        "The first stops new submissions and lets accepted jobs finish. The second tries to interrupt active jobs and returns queued jobs that never started. A running job can ignore interruption, so neither call proves every worker has stopped.",
      followUp: "How do you wait during shutdown?",
      reply:
        "Call workers.awaitTermination() with a time limit after requesting shutdown. Check its boolean result. If it returns false there is still work to account for.",
    },
    {
      id: "async-5",
      section: "Executors & futures",
      title:
        "When would I choose future.thenCompose() over future.thenApply()?",
      answer:
        "If the next function turns a price into text, it returns a plain String. Use thenApply(). If it calls another service and returns a future for a fee, use thenCompose() to get one future for the fee.",
      followUp: "How can you spot the mistake?",
      reply:
        "Check the type. A CompletableFuture containing another CompletableFuture means the caller has to unwrap two layers. The next lesson shows exactly where that happens.",
    },
  ],
  body: `A product page needs the price and the delivery fee. The price service takes 300 milliseconds. The delivery service takes 200. You have two workers. Can the page show a total after just 300 milliseconds? First ask what information each service needs before it can start.

## Draw the timeline

If both services only need the product ID and already know the destination, start them together. Imagine a stopwatch starting when the requests leave.

~~~sequence
0 ms|Start both|Two free workers pick up two separate jobs. If we waited for the price before submitting the fee, the second worker would sit idle.
200 ms|Fee ₹20|We know the fee. We still need the price, so we cannot display the total.
300 ms|Total ₹520|The price of ₹500 arrives. Adding 20 is quick. The slower service determined most of the waiting time.
~~~

Now change the rule. Delivery is free if the item costs at least ₹1,000 and the fee service needs the price to decide. It has to wait for the first answer. Two workers cannot remove that dependency. We are back to roughly 500 ms plus the time spent starting and combining work.

## Give a job to a worker

An **executor** takes a task and arranges for a thread to run it. A thread pool is one way to do this. It keeps workers ready and reuses them. A **future** gives the caller something to hold while the answer is still being calculated. Java’s \`CompletableFuture\` class also lets us say what to do when the answer arrives.

~~~unpack
var base = CompletableFuture.supplyAsync(() -> 500, workers);
var base|Local variable|Java infers the type CompletableFuture<Integer>. The value held here is the future. We do not have to wait for 500 yet.
CompletableFuture.supplyAsync|Static method|Call this method on the class to submit a job and get back a future for its result.
() -> 500, workers|Two arguments|The first is a tiny function returning 500. The second tells Java which pool should run the function.
~~~

The arrow does not make the task run in parallel by itself. The method receiving that function decides when and where to run it. The short jobs in this example stand in for the real service calls, so the program prints the right price without simulating network delays.

## Trace the complete program

~~~java
import java.util.concurrent.*;

public class QuoteSum {
    public static void main(String[] args) throws Exception {
        ExecutorService workers = Executors.newFixedThreadPool(2);
        try {
            var base = CompletableFuture.supplyAsync(() -> 500, workers);
            var fee = CompletableFuture.supplyAsync(() -> 20, workers);
            var total = base.thenCombine(fee, Integer::sum);
            System.out.println(total.get(3, TimeUnit.SECONDS));
        } finally {
            workers.shutdown();
        }
    }
}
~~~

~~~output
520
~~~

1. \`Executors.newFixedThreadPool(2)\` allows two workers. Both submissions happen before the caller waits.
2. \`base.thenCombine(fee, Integer::sum)\` creates another future. Once both values arrive, Java calls the equivalent of \`Integer.sum(500, 20)\`. The result goes into \`total\`.
3. \`total.get(3, TimeUnit.SECONDS)\` waits up to three seconds for that number. It prints 520 on success. Only the caller waits here. The workers can keep making progress.
4. The \`finally\` block runs even if the wait throws. \`workers.shutdown()\` closes the pool to new work and lets accepted work finish. We created this pool here, so we own its cleanup.

Try replacing the first 500 with \`Integer.parseInt("oops")\`. The first task fails. The sum never runs. The waiting caller sees \`ExecutionException\`. Read the cause further down the stack trace to find the \`NumberFormatException\` and the bad input.

## Spot a wait in the wrong place

~~~java
var base = CompletableFuture.supplyAsync(() -> 500, workers);
int price = base.get();
var fee = CompletableFuture.supplyAsync(() -> 20, workers);
~~~

Picture a real slow service in place of 500. The program pauses at \`base.get()\` before it even tells the second worker about the fee. Start both independent tasks before waiting. Another bug is to fill the pool with jobs that each wait for a new job in that same pool. With no free worker, nobody starts the new jobs.

## What changes under load?

Suppose we receive 100 calls every second and each needs half a second of waiting. Roughly 50 calls will be in progress at a time if arrivals are steady and there is enough capacity. If the service slows to five seconds, that demand grows to 500. Where do all the extra calls go?

The fixed pool above queues waiting jobs without a useful upper bound. In a busy API, cap the waiting queue and concurrent calls. When full, reject extra requests with a clear response or omit an optional feature. Never invent a price. Also put a timeout on the real network call. The limit on \`total.get()\` only limits this caller’s wait.

On Java 21, virtual threads can make a large number of waiting tasks cheaper. They cannot give the database extra connections or force a slow provider to accept more requests. Choose a limit based on what that provider can handle.`,
};
