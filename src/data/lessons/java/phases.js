export default {
  topic: "java",
  id: "phases",
  name: "Phaser & multi-stage work",
  title: "Who tells the importer that every file is ready?",
  related: [],
  drills: [
    {
      id: "phases-1",
      section: "Phaser & multi-stage work",
      title: "Why keep a coordinator registered?",
      answer:
        "It prevents early advancement while the coordinator adds workers. It also provides a participant that can wait for the second round.",
      followUp: "Could I register all three at construction?",
      reply:
        "Yes. Use new Phaser(3) when the size is known and make sure each registration is fulfilled.",
    },
    {
      id: "phases-2",
      section: "Phaser & multi-stage work",
      title: "Why can a batch appear successful after a worker crashes?",
      answer:
        "Deregistration allows the others to continue. It tells them nothing about why the worker left.",
      followUp: "How do you propagate the failure?",
      reply:
        "Record the error before arrival, check that result after the barrier, and skip the write or cancel the batch.",
      scenario: true,
    },
    {
      id: "phases-3",
      section: "Phaser & multi-stage work",
      title: "When is a CountDownLatch simpler?",
      answer:
        "Use it when one group only needs to wait once for a fixed number of completion signals. Workers can signal and leave immediately.",
      followUp: "When is a CyclicBarrier convenient?",
      reply:
        "When the same fixed group of workers must meet repeatedly, possibly running a shared action between rounds.",
    },
    {
      id: "phases-4",
      section: "Phaser & multi-stage work",
      title: "What does a negative phase number mean?",
      answer:
        "The phaser has terminated. Waiting methods can return a negative result so callers can stop.",
      followUp: "Is termination proof of success?",
      reply:
        "No. A coordinator can call forceTermination() on failure, and the default phaser also terminates when no parties remain.",
    },
    {
      id: "phases-5",
      section: "Phaser & multi-stage work",
      title: "Does a timeout remove the late worker automatically?",
      answer:
        "No. A timeout only ends the caller's wait. Other participants may still be working or waiting.",
      followUp: "Should a timed-out caller report another arrival?",
      reply:
        "No. If it already called arrive(), a second signal can corrupt the counts. Apply the agreed failure policy instead.",
      scenario: true,
    },
  ],
  check: [
    "Three parties are registered. One arrives and deregisters, then the other two arrive and wait. How many parties start the next round?",
    1,
    ["One", "Both waiting callers remain registered."],
    ["Two", "Only the departing participant gave up its place."],
    ["Three", "Deregistration also changes the next round."],
  ],
  body: `Two files contain customers and their orders. You want to validate both before saving either. Once validation is over, the customer worker is finished, while the order worker has one more job. A fixed count is awkward when the team changes between steps.

## Count promises instead of threads

A \`Phaser\` is a Java class that tracks rounds, numbered from zero. Each registered participant owes one arrival per round. When everyone arrives, the phase advances. The object counts arrivals. It cannot tell whether you accidentally reported the same person's arrival twice.

~~~unpack
Phaser gate = new Phaser(1);
Phaser|Java class|A reusable meeting point where the number of participants can change.
gate|Shared object|The coordinator and both workers must refer to this same object.
new Phaser(1)|Constructor|Register the coordinator now so a quick worker cannot finish a round before registration is complete.
~~~

## Separate arrival from departure

Call \`arriveAndAwaitAdvance()\` when you need everyone else to catch up and you will participate again. Call \`arriveAndDeregister()\` when this is your last contribution. You count as having arrived now and owe nothing next round.

~~~sequence
Registration|3 parties|The coordinator adds two workers before starting either. The first round needs three arrivals.
Validation|2 remain|The customer worker leaves. The coordinator and order worker wait until both files have been examined.
Import|0 remain|The order worker finishes and leaves. The coordinator observes completion, then deregisters too.
~~~

> Har round mein dekho ki kisne aane ka vaada kiya tha. Koi worker agle round mein nahi aayega toh abhi uski registration hatao, warna baaki log uska intezaar karenge.

## Prevent a bad customer file from reaching the database

~~~java
import java.util.concurrent.Phaser;
import java.util.concurrent.atomic.AtomicBoolean;

public class ImportPhases {
    public static void main(String[] args) throws Exception {
        Phaser gate = new Phaser(1);
        AtomicBoolean valid = new AtomicBoolean(true);
        gate.bulkRegister(2);
        Thread customers = new Thread(() -> {
            try {
                String id = "";
                if (id.isBlank()) valid.set(false);
            } finally {
                gate.arriveAndDeregister();
            }
        });
        Thread orders = new Thread(() -> {
            try {
                int quantity = 2;
                if (quantity < 1) valid.set(false);
                gate.arriveAndAwaitAdvance();
                System.out.println(valid.get() ? "Save orders" : "Skip orders");
            } finally {
                gate.arriveAndDeregister();
            }
        });
        customers.start();
        orders.start();
        gate.arriveAndAwaitAdvance();
        gate.arriveAndAwaitAdvance();
        gate.arriveAndDeregister();
        customers.join();
        orders.join();
        System.out.println("Import finished");
    }
}
~~~

~~~output
Skip orders
Import finished
~~~

The first coordinator wait means validation has finished. The second means the order decision has finished. A fast order worker can already have left by then. That is fine because the coordinator still belongs to round one. Replace the empty customer ID with \`"C7"\` to take the success path.

## Track down one missing arrival

Suppose you register five workers but run them on a pool of two. The first two might both reach the meeting point and wait. The other three are still queued. Log \`getPhase()\` and \`getUnarrivedParties()\` alongside pool and queue sizes. Five registered workers do not create five available threads.

In a real import, an unexpected validation exception must also mark the batch invalid before leaving. If a task cannot even start, undo its registration or terminate the run. For a deadline, use \`arrive()\` followed by \`awaitAdvanceInterruptibly(phase, timeout, unit)\` and give the team a shared cancellation policy.`,
};
