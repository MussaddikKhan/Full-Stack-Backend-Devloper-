export default {
  topic: "java",
  id: "atomics",
  name: "Volatile, CAS & atomics",
  title: "How can two people book the last seat?",
  related: [],
  drills: [
    {
      id: "atomics-1",
      section: "Volatile, CAS & atomics",
      title: "What does happens-before guarantee between two threads?",
      answer:
        "A clock can tell us when we observed two events. Java also needs a rule that makes one thread’s writes visible to another. Suppose a worker sets result to 42 and exits. Once worker.join() returns normally after that thread finishes, the caller can read the 42 written by the worker. That guarantee is an example of happens-before.",
      followUp: "Would Thread.sleep(100) give the same guarantee?",
      reply:
        "No. Sleeping only pauses the caller. The worker might still be running when the caller wakes up. A successful wait for the worker to finish establishes the ordering we need.",
    },
    {
      id: "atomics-2",
      section: "Volatile, CAS & atomics",
      title: "Can seats.compareAndSet(1, 0) miss a change?",
      answer:
        "Yes. Picture 1 seat, then 0 after a sale, then 1 after a cancellation. The call sees 1 again and may succeed. This is the ABA problem, named after the sequence A → B → A. Comparing the current number alone tells you nothing about its history.",
      followUp: "Does every booking counter need a version number?",
      reply:
        "No. For any available seat, a fresh 1 may be enough. If a reservation must still belong to the same customer, check its identity and a version that changes on each update. In memory, AtomicStampedReference can compare a reference and a version together.",
      scenario: true,
    },
    {
      id: "atomics-3",
      section: "Volatile, CAS & atomics",
      title: "Why might a loop around seats.compareAndSet() slow down?",
      answer:
        "With 100 buyers reading 10 seats, only one can change 10 to 9. The others may have to read and try again. Those failed attempts use CPU time. One buyer could repeatedly lose even as other buyers make progress.",
      followUp: "How would you see that in a test?",
      reply:
        "Count attempts per successful booking. Compare 1 buyer with 100. Measure completed requests per second and the time taken by the slowest few requests. For example, a 95th percentile of 200 ms means about 95 in 100 finished within 200 ms.",
    },
    {
      id: "atomics-4",
      section: "Volatile, CAS & atomics",
      title: "When would you use AtomicInteger instead of LongAdder?",
      answer:
        "Use the AtomicInteger class when one update must tell the caller an exact result. For example, counter.incrementAndGet() gives successive callers 1 and 2 from an initial 0. For a busy page-view counter, the LongAdder class lets visits accumulate separately. A call to hits.sum() adds them up and may miss updates still in progress.",
      followUp:
        "Can I call hits.increment() and then hits.sum() to issue ticket numbers?",
      reply:
        "Two callers could both increment before either reads. Both might then receive 2. An increment and a read in one atomic method avoids that race for a single shared counter. For permanent ticket IDs across restarts or servers, use a shared database sequence and enforce uniqueness.",
    },
  ],
  check: [
    "Mira took the last seat. The shared value is 0. Ali calls seats.compareAndSet(1, 0). What does his call return?",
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
  body: `Mira and Ali each tap **Book**. The concert has one seat left. A second later the screen says “Sold out”. That looks right, until both phones receive a ticket. How can the counter show the right number while the booking system is wrong?

## Follow the two requests

Imagine one Java program handling both requests. Each request runs on its own thread, so either one can pause between lines. Both threads can see the same counter. Here is a tempting first attempt.

~~~java
int seen = seats.get();
if (seen > 0) {
    seats.set(seen - 1);
    return true;
}
return false;
~~~

Read \`seats.get()\` as “tell me the count right now”. The variable \`seen\` holds a copy of that number. \`seats.set(0)\` writes zero into the shared counter. We issue a ticket whenever this method returns \`true\`.

Mira reads 1. Before she writes anything, Ali also reads 1. Mira now writes 0. Does Ali’s local copy change? **No.** He subtracts one from his own copy of 1, writes 0 and gets a ticket too. The mistake is treating a past observation as permission to sell. Even changing this to a single unconditional decrement could take the count from 1 to 0 and then to −1. The counter must only go down if a seat is still available.

## Meet the counter

~~~unpack
AtomicInteger seats = new AtomicInteger(1);
AtomicInteger|Class|Java provides this type in java.util.concurrent.atomic. It holds one whole number and offers methods that can safely change it in one step.
seats|Variable|This is the name we use to reach that counter. Both requests must use the very same object.
new AtomicInteger(1)|Object creation|The constructor receives 1 as the initial count. Creating a fresh counter per request would give each customer a separate seat.
~~~

“Atomic” means that other threads cannot slip a change into the middle of a single operation. Each call to \`seats.get()\` or \`seats.set(0)\` is atomic on its own. The gap **between** those calls is still there. We need one method that checks the count and changes it together.

## Compare and set, one move at a time

~~~unpack
boolean booked = seats.compareAndSet(1, 0);
booked|Result|A boolean can be true or false. Issue a ticket only when this call returns true.
seats.compareAndSet|Method|Ask the counter to compare its current value and make a change in one indivisible operation. This is compare-and-set, or CAS.
1, 0|Arguments|The first number is what I expect to find. The second is what I want to write if my expectation is still correct.
~~~

Start with **Separate read & write** and count the confirmations. Then switch to **With CAS**. Watch Ali’s phone when he tries to book.

~~~booking
~~~

Ali’s call returns \`false\` even though the number he wanted to write is already there. That distinction matters. “The seat is gone” tells him nothing about **who got it**. The return value does.

## Run the same mistake on demand

A real timing bug might disappear when you run the program again. To study it, save Ali’s old view first. Let Mira finish. Then ask Java to use the old view. One thread can reproduce that exact order every time.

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

1. \`oldView\` saves 1. The first \`claim(seats)\` is Mira’s turn. Her comparison succeeds, so line one prints \`true\`.
2. Ali still expects 1. The shared value is 0. His attempt prints \`false\` and changes nothing.
3. Ali tries the full \`claim(seats)\` method. This time he reads 0. The guard at the top stops him before he subtracts. That explains the second \`false\`.
4. The last read prints 0. Count the \`true\` lines as well. There is exactly one.

Why use a loop? Change the starting count to **2**. Mira takes one. Ali’s old comparison still fails, but a fresh read now finds 1. He can book it. The four lines become \`true, false, true, 0\`. A failed comparison means “look again”. Only the fresh check decides “sold out”.

## Would volatile fix it?

Say a worker prepares a report and then sets a \`volatile boolean ready\` flag to \`true\`. Another thread reads that flag and sees \`true\`. In this handoff, it can also see the report writes made before the flag was set. Java calls this ordering guarantee **happens-before**. The Java Memory Model is the set of rules describing which writes one thread may see from another.

Try the seat example with a \`volatile int\` instead. Both reads of 1 can happen before either write. Both are perfectly up to date at the moment of reading. Better visibility alone cannot close that gap. Even \`seatsLeft--\` has to read, subtract and write. A \`synchronized\` block around the entire decision also works when both callers take the same lock.

## Counting visits or selling tickets?

A dashboard counts every person who opens the concert page. Nobody needs a ticket number for a page view. If thousands of requests keep trying to change one number, they get in each other’s way. That competition is called **contention**.

Java’s \`LongAdder\` class can spread increments across several internal counters under heavy traffic. Call \`hits.increment()\` to add a visit and \`hits.sum()\` to add up the counters. Try a few visits from A and B.

~~~counter
~~~

Imagine a reader adding two cells. It reads 2 from the first. A writer changes that cell to 3, then another changes the second cell from 3 to 4. The reader sees 4 in the second cell and reports 6 even though the current total is 7. Once writers stop, a fresh sum gives the exact total. This is useful for a dashboard. Selling the last ticket requires one definite winner.

## What changes on a real booking site?

Put the app on two servers. Each has its own memory, so each could start with a counter of 1. Put the decision where both requests meet, for example in one database operation.

~~~sql
UPDATE concert SET remaining = remaining - 1
WHERE id = 42 AND remaining > 0;
~~~

Check the number of changed rows. One means this request took a seat. Zero means it took none. Save the booking and the change together in one transaction so a failed booking can undo the subtraction. Give each request a unique booking key too, so a repeated tap can return the first confirmation.

In an interview, start with the rule you have to protect. “One seat should produce at most one confirmation. I can enforce that with a conditional update on the shared counter. If the service runs on multiple machines, I move that check into the shared database.” Then show the two reads of 1 to explain why.`,
};
