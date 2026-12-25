export default {
  topic: "java",
  id: "composing",
  name: "CompletableFuture chains",
  title: "Which future depends on which result?",
  related: [],
  drills: [
    {
      id: "composing-1",
      section: "CompletableFuture chains",
      title: "How do allOf and anyOf differ?",
      answer:
        "allOf completes after all supplied futures finish and gives a Void result. anyOf mirrors a first completed result or failure as Object.",
      followUp: "How do I collect the values after allOf?",
      reply:
        "Keep the original typed futures and read their results after a successful allOf. Handle failures according to the report policy.",
    },
    {
      id: "composing-2",
      section: "CompletableFuture chains",
      title: "Can I reuse a completed future in multiple chains?",
      answer:
        "Yes. Register independent transformations on it. Each dependent stage has its own completion.",
      followUp: "Could consumers still interfere?",
      reply:
        "Yes, if the shared result is a mutable object. Publish immutable data.",
      scenario: true,
    },
    {
      id: "composing-3",
      section: "CompletableFuture chains",
      title: "When should I use supplyAsync instead of completedFuture?",
      answer:
        "Use supplyAsync to schedule a supplier. completedFuture is appropriate when the value is already available.",
      followUp: "Does completedFuture(load()) make load asynchronous?",
      reply: "No. Java evaluates load before the call.",
    },
    {
      id: "composing-4",
      section: "CompletableFuture chains",
      title: "What is a non-blocking composition?",
      answer:
        "Register a continuation and return the dependent stage so a worker need not wait for the earlier result.",
      followUp:
        "Does wrapping a blocking HTTP call automatically make the client non-blocking?",
      reply: "No. A worker can still block inside the supplier.",
    },
  ],
  check: [
    "Which operation combines a future price and a separate future fee by adding both values?",
    2,
    ["thenRun", "It receives no result."],
    ["thenAccept", "It consumes one result without producing a sum."],
    [
      "thenCombine",
      "It accepts two successful values and a combining function.",
    ],
  ],
  body: `A checkout needs an address, a delivery quote based on that address and a product price that does not depend on the address. Draw arrows before you choose methods. Independent work can overlap. Dependent work needs an earlier result.

## Read the shape of a stage

ThenApply transforms a successful result into an ordinary value. ThenCompose starts another stage that depends on it and flattens the nested result. ThenCombine joins two independent successes. ThenAccept consumes a result, while thenRun acts after success without receiving it.

## Complete the inputs by hand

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

Completing price leaves the address dependency open. Completing address supplies Pune and the delivery stage supplies 20. The total becomes available. An ordinary second complete cannot replace the first result, so it returns false. No sleeps or external API calls are needed to test this graph.

> Delivery ke liye address chahiye, isliye compose. Price aur delivery dono milkar total banate hain, isliye combine.

## Debug a nested future

Change thenCompose to thenApply. The fee now represents a future whose value is another future. The compiler rejects the sum because the right argument is no longer an Integer. Inspect the inferred type first. Restore thenCompose instead of introducing a blocking join inside the callback.

A non-async continuation can run on the thread that completes the prior stage or on a registering caller when the result is ready. For expensive work choose an explicit executor with an Async variant. Otherwise asynchronous methods commonly use the common pool.`,
};
