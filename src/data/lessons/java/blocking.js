export default {
  topic: "java",
  id: "blocking",
  name: "BlockingQueue",
  title: "What happens when workers fall behind",
  related: [],
  drills: [
    {
      id: "blocking-1",
      section: "BlockingQueue",
      title: "Is a queue handoff enough for visibility?",
      answer:
        "Actions before placing an object in a BlockingQueue happen-before subsequent access to that item through removal in another thread.",
      followUp: "Can the producer keep mutating it afterwards?",
      reply:
        "Those later writes need separate coordination. Prefer immutable messages.",
    },
    {
      id: "blocking-2",
      section: "BlockingQueue",
      title: "When would you use SynchronousQueue?",
      answer:
        "For direct handoff with no storage. A producer must pair with a consumer.",
      followUp: "What if no consumer is ready?",
      reply: "An immediate offer can return false.",
    },
    {
      id: "blocking-3",
      section: "BlockingQueue",
      title: "How can I stop consumers waiting in take?",
      answer:
        "Use interruption and an orderly shutdown policy, or design explicit end messages after all producers finish.",
      followUp: "What fails with one end message for four consumers?",
      reply:
        "One may stop while three continue waiting. Account for every consumer.",
      scenario: true,
    },
    {
      id: "blocking-4",
      section: "BlockingQueue",
      title: "Do all blocking queues bound memory by default?",
      answer:
        "No. LinkedBlockingQueue without an explicit capacity has a very large default limit. PriorityBlockingQueue is logically unbounded.",
      followUp: "What should control the limit?",
      reply: "The allowed wait, item size and sustainable consumer throughput.",
    },
  ],
  check: [
    "In a full one-slot queue, which call can decline work immediately?",
    2,
    ["put", "It waits for space."],
    ["take", "It consumes existing work."],
    ["offer without a timeout", "It returns false when no slot is available."],
  ],
  body: `An importer reads 500 rows per second but writes only 100. After one minute an unbounded queue could hold about 24,000 waiting rows. A larger queue postpones the problem. Decide what the producer should do when space runs out.

## Put a limit on waiting work

ArrayBlockingQueue takes a fixed capacity. A producer can wait with put, immediately check with offer, or offer for a limited time. A consumer can wait with take or choose a timed poll. This feedback from a slow consumer is called backpressure.

## Reproduce a full queue without sleep

~~~java
import java.util.concurrent.*;

public class JobBuffer {
    public static void main(String[] args) throws Exception {
        BlockingQueue<String> jobs = new ArrayBlockingQueue<>(1);
        jobs.put("A");
        System.out.println(jobs.offer("B"));
        String job = jobs.take();
        System.out.println(job);
        System.out.println(jobs.offer("B", 1, TimeUnit.SECONDS));
        System.out.println(jobs.take());
    }
}
~~~

~~~output
false
A
true
B
~~~

A fills the only slot. The first offer of B fails immediately. Once A leaves, the timed offer succeeds immediately because the timeout is a maximum wait. This example deliberately retains B for retry.

> Queue bhar gayi to producer kya karega? Wait, retry ya reject ka decision pehle lo. False return ignore kiya to job gayab ho sakti hai.

## Debug a worker that never finishes

Replacing the first offer with put would block the only thread before it could reach take. In a thread dump look for a producer parked inside put and verify that a consumer can actually run. Separate worker capacity where necessary and handle interruption during shutdown.

In a service, never silently ignore a false offer. Reject with a retriable response, persist for later processing or apply a defined discard policy. Monitor oldest task age alongside queue size.`,
};
