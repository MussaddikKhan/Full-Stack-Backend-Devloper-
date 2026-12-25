export default {
  topic: "java",
  id: "atomics",
  name: "Volatile, CAS & atomics",
  title: "Claiming the last seat with compare-and-set",
  related: [],
  drills: [
    {
      id: "atomics-1",
      section: "Volatile, CAS & atomics",
      title: "What does happens-before add beyond wall-clock order?",
      answer:
        "It is a Java memory ordering and visibility guarantee. Unlocking a monitor happens-before a later acquisition of that same monitor.",
      followUp: "What does join provide?",
      reply:
        "A thread’s actions happen-before another thread successfully returns from joining its termination.",
    },
    {
      id: "atomics-2",
      section: "Volatile, CAS & atomics",
      title: "Can a value change without CAS noticing?",
      answer:
        "Yes. If it goes A to B to A, a comparison against A can succeed. This is the ABA problem.",
      followUp: "When would a stamp help?",
      reply:
        "Include a version in the state or use AtomicStampedReference when history matters.",
      scenario: true,
    },
    {
      id: "atomics-3",
      section: "Volatile, CAS & atomics",
      title: "Is a CAS loop guaranteed to be fast?",
      answer:
        "No. Contention can cause repeated failures and consume CPU. An individual caller can lose many races.",
      followUp: "What would you measure?",
      reply:
        "Retry frequency, CPU use, throughput and tail latency under realistic contention.",
    },
    {
      id: "atomics-4",
      section: "Volatile, CAS & atomics",
      title: "How do AtomicInteger and LongAdder differ?",
      answer:
        "AtomicInteger supplies operations on one counter with an exact atomic result. LongAdder spreads updates across cells and sums them for observation.",
      followUp: "Which suits allocating unique tickets?",
      reply:
        "Use an exact atomic sequence within one process and a durable cross-process allocation strategy if necessary.",
    },
  ],
  check: [
    "After reading 1, another worker writes 0. What does compareAndSet(1, 0) return now?",
    1,
    ["true", "The current value differs from the expected value."],
    [
      "false",
      "CAS checks the old value even if the proposed value is already present.",
    ],
    [
      "It blocks until the value is 1",
      "A failed comparison returns immediately.",
    ],
  ],
  body: `Two callers see one seat. An atomic decrement alone could return zero to the first and minus one to the second. The rule is stronger than counting. Only subtract if a seat still exists.

## Make the condition part of the change

A volatile read observes writes according to the Java Memory Model. A write to a volatile field happens-before subsequent reads of that field. That ordering also publishes earlier work to the reader. But another thread may update the field between your read and your write.

Compare-and-set, or CAS, asks for one indivisible decision. Change the current value from expected to proposed only if it still equals expected. A failed comparison tells you to reconsider the rule against a fresh value.

## Force a stale observation

~~~java
import java.util.concurrent.atomic.AtomicInteger;

public class SeatClaim {
    static boolean claim(AtomicInteger seats) {
        while (true) {
            int seen = seats.get();
            if (seen <= 0) return false;
            if (seats.compareAndSet(seen, seen - 1)) return true;
        }
    }

    public static void main(String[] args) throws Exception {
        var seats = new AtomicInteger(1);
        int oldView = seats.get();
        System.out.println(claim(seats));
        System.out.println(seats.compareAndSet(oldView, oldView - 1));
        System.out.println(claim(seats));
        System.out.println(seats.get());
    }
}
~~~

~~~output
true
false
false
0
~~~

The first claim replaces 1 with 0. The second simulated caller still expects 1, so its CAS fails. A fresh claim reads zero and declines. The sequential stale read models the critical interleaving without hoping for two threads to collide.

> Pehle dekha tha ek seat hai. Ab bhi ek hai tabhi update karo. Agar koi aur le chuka hai to current value dobara dekho.

## Debug a retry that charges twice

Do not call a payment gateway in a retryable update function. A competing write may cause the function to execute repeatedly even when only one value is stored. Keep the calculation pure. Perform external work through an explicit reservation and payment workflow with idempotency and expiration.

CAS helps when one atomic value describes the rule. For several balances use one immutable state in an AtomicReference, protect the complete invariant with a lock, or use database transactions when the boundary spans processes.`,
};
