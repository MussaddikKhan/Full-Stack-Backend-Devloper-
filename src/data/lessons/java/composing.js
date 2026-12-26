export default {
  topic: "java",
  id: "composing",
  name: "CompletableFuture chains",
  title: "How to connect a price, an address and a delivery fee",
  related: [],
  drills: [
    {
      id: "composing-1",
      section: "CompletableFuture chains",
      title:
        "How do CompletableFuture.allOf() and CompletableFuture.anyOf() differ?",
      answer:
        "For a page needing three panels, allOf() finishes after all three finish. A failure makes the combined result fail. For a race between two mirrors, anyOf() follows the first completion, even if that is a failure.",
      followUp: "Does allOf() give me a list of results?",
      reply:
        "It gives a CompletableFuture<Void>. Keep the original futures and read their values after allOf() succeeds. This also keeps each original result’s type.",
    },
    {
      id: "composing-2",
      section: "CompletableFuture chains",
      title: "Can two screens use the same completed future?",
      answer:
        "Yes. A result stays available. One chain can format 520 as a price and another can calculate a reward from the same 520. Attaching the second step does not repeat the original service call.",
      followUp: "What if the result is a mutable list?",
      reply:
        "Two readers can still share the same list object. If one modifies it, the other may see the modification. Prefer an immutable result or give each reader an appropriate copy.",
      scenario: true,
    },
    {
      id: "composing-3",
      section: "CompletableFuture chains",
      title:
        "When do I need CompletableFuture.supplyAsync() instead of CompletableFuture.completedFuture()?",
      answer:
        "For a cached fee I already know, completedFuture(20) gives an immediately successful future. For a slow calculation I want a worker to perform, I submit the calculation with supplyAsync().",
      followUp:
        "Will completedFuture(loadPrice()) move the lookup to another thread?",
      reply:
        "No. Java evaluates loadPrice() on the calling thread before passing the result to completedFuture(). Supply a function such as () -> loadPrice() to supplyAsync() to run it through an executor.",
    },
    {
      id: "composing-4",
      section: "CompletableFuture chains",
      title: "What does non-blocking composition mean here?",
      answer:
        "I register the delivery calculation on the address future and return a future to the caller. My thread does not wait for the address. When the address arrives, Java can continue the work.",
      followUp: "Does this make every operation non-blocking?",
      reply:
        "No. If the delivery method makes a blocking HTTP request, a thread still waits there. And the final total.join() in our console program can wait until the total is ready.",
    },
  ],
  check: [
    "Which operation combines a future price and a separate future fee by adding both values?",
    2,
    ["thenRun", "It receives no result."],
    ["thenAccept", "It consumes one result without producing a sum."],
    [
      "thenCombine()",
      "It accepts two successful values and a combining function.",
    ],
  ],
  body: `The basket costs ₹500. Delivery to Pune costs ₹20, but we still need the customer’s address. The price can arrive at any time. The delivery calculation needs a city. Let’s build this checkout so the dependency is visible in the code.

## Trace the address first

Suppose the customer typed \`" Pune "\` with extra spaces. The method \`String.strip()\` removes surrounding whitespace. Our own \`delivery\` method then looks up the cleaned city and returns a future holding the fee.

~~~unpack
var fee = address.thenApply(String::strip).thenCompose(Stages::delivery);
address|Starting future|Its eventual value is a String. The chain can be set up before the address arrives.
.thenApply(String::strip)|Method call|On success, take the city and call its strip() method. The function returns text, so this stage holds the cleaned text.
.thenCompose(Stages::delivery)|Method call|Pass the cleaned city to delivery(). It already returns a future. Follow that future so fee gives us a number directly when ready.
~~~

Read \`Stages::delivery\` as a reference to a method. The longer spelling here is \`city -> Stages.delivery(city)\`. Java will call it once the city is available. No worker needs to sit inside that function waiting for the input.

## Watch the two inputs meet

~~~sequence
Price arrives|₹500|The product price is complete. There is no city yet. Asking total.isDone() gives false.
City arrives|Pune → ₹20|The space on each side disappears. The delivery method recognises Pune and supplies 20. The fee is now ready.
Both ready|₹520|price.thenCombine(fee, Integer::sum) takes the two numbers and adds them. A successful total.join() now returns 520.
~~~

A future does not require a background thread. You can fill one by hand with \`complete()\`. That makes it possible to recreate this order every time without using a timer.

## Run the checkout

~~~java
import java.util.concurrent.CompletableFuture;

public class Stages {
    static CompletableFuture<Integer> delivery(String city) {
        return CompletableFuture.completedFuture(city.equals("Pune") ? 20 : 50);
    }

    public static void main(String[] args) throws Exception {
        var address = new CompletableFuture<String>();
        var price = new CompletableFuture<Integer>();
        var fee = address.thenApply(String::strip).thenCompose(Stages::delivery);
        var total = price.thenCombine(fee, Integer::sum);
        price.complete(500);
        System.out.println(total.isDone());
        address.complete(" Pune ");
        System.out.println(total.join());
        System.out.println(address.complete("Mumbai"));
    }
}
~~~

~~~output
false
520
false
~~~

The first print happens too early for a total, so you see \`false\`. Completing the address allows the next two steps to finish. The second print is 520. The final call tries to replace Pune with Mumbai. An ordinary \`complete()\` can only win once. This attempt returns \`false\` and leaves the existing address alone.

Move \`address.complete(" Pune ")\` above \`price.complete(500)\`. The first print now shows \`true\` in this example. Both inputs were available by the time we checked. Replace Pune with Mumbai in the first completion and the sum becomes 550.

## Find a type error before it becomes a waiting problem

Change \`thenCompose(Stages::delivery)\` to \`thenApply(Stages::delivery)\`. The function already returns \`CompletableFuture<Integer>\`. Putting that entire return value inside another future gives \`CompletableFuture<CompletableFuture<Integer>>\`. Now the addition receives a future where it needs an integer. The compiler points at the addition even though the mistake is one line earlier.

Restore \`thenCompose()\`. Calling \`join()\` inside the callback could tie up a worker that the delivery job itself needs. The point of composing is to tell Java which result should trigger the next operation.

## Choose by what the next function needs

| What you want | Call | What happens on success |
| --- | --- | --- |
| Clean a city | \`address.thenApply(String::strip)\` | Turn one value into another |
| Look up a delivery fee | \`city.thenCompose(Stages::delivery)\` | Follow the future returned by the lookup |
| Add two results | \`price.thenCombine(fee, Integer::sum)\` | Use both results together |
| Print the total | \`total.thenAccept(System.out::println)\` | Use the value and produce no new value |
| Stop the spinner | \`total.thenRun(stopSpinner)\` | Run a task without receiving the value |

The methods above run their functions on success. A failed address will skip the normal delivery calculation. A callback without an \`Async\` suffix might run on the thread finishing the previous step, or on the thread registering it if the result is already ready. Keep that work short. For an expensive transformation, choose \`thenApplyAsync(function, workers)\` and a suitable pool.`,
};
