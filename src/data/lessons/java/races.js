export default {
  topic: "java",
  id: "races",
  name: "Race conditions",
  title: "Two borrowers, one remaining book",
  related: ["increment", "visibility"],
  drills: [
    {
      id: "volatile-array",
      section: "Race conditions",
      title: "Does a volatile array field make every slot volatile?",
      answer:
        "No. The volatile field protects access to the reference. Later ordinary writes to individual elements need their own coordination.",
      followUp: "How do I handle independent counters?",
      reply:
        "AtomicIntegerArray supports atomic updates per slot. For a multi-slot invariant use wider coordination.",
      scenario: true,
    },
    {
      id: "races-1",
      section: "Race conditions",
      title: "What does happens-before mean in Java?",
      answer:
        "It is an ordering guarantee in the Java Memory Model. Writes before one action are visible to a later action connected by the required ordering rules.",
      followUp: "Give a useful example.",
      reply:
        "Actions in a worker happen-before another thread successfully returns from joining that worker. The caller can then observe completed writes.",
    },
    {
      id: "races-2",
      section: "Race conditions",
      title: "Why is count++ unsafe even on a volatile field?",
      answer:
        "It reads, adds and writes. Two readers may obtain the same old count and overwrite each other’s increments.",
      followUp: "Would AtomicInteger help?",
      reply:
        "incrementAndGet() makes this single increment atomic. It does not turn a multi-field business update into one atomic operation.",
    },
    {
      id: "races-3",
      section: "Race conditions",
      scenario: true,
      title:
        "Would an AtomicInteger for copies and another for loans maintain their sum?",
      answer:
        "No. Another thread could observe the state after one update but before the other.",
      followUp: "How do you preserve the pair?",
      reply:
        "Use one lock around both changes and consistent reads, or atomically replace a single immutable state containing both values.",
    },
    {
      id: "races-4",
      section: "Race conditions",
      title: "How does compare-and-set avoid a lost update?",
      answer:
        "It changes the value only if the current value still matches the expected value. A failed attempt rereads state and decides again.",
      followUp: "Why avoid sending an email inside the update function?",
      reply:
        "A retry can evaluate the function several times. Keep the computation free of external side effects.",
    },
    {
      id: "races-5",
      section: "Race conditions",
      scenario: true,
      title: "How would you test the original race without waiting for luck?",
      answer:
        "In a test version place a barrier after each read so both have captured 1 before writing. Record both return values.",
      followUp:
        "Should the fixed version use the same barrier inside the lock?",
      reply:
        "No. The first worker would wait forever for a second worker that cannot enter. Coordinate starts outside the protected region.",
    },
  ],
  body: `One copy remains. Student A presses Borrow at almost the same moment as student B. Both see “success”. The database still shows zero copies, so the final number looks reasonable. How did we promise the same book twice?

## Reconstruct the failure

Consider this simplified Java method on a shared object. Assume two threads call it and that each can see the value 1. The local variable belongs to one call. The field belongs to the shared object.

~~~java
private int copies = 1;

boolean borrow() {
    int seen = copies;
    if (seen == 0) return false;
    copies = seen - 1;
    return true;
}
~~~

~~~race
~~~

One legal ordering lets both calls read 1 before either changes the field. Each computes zero and returns true. There is no negative number to alert us. The business invariant is **successful loans cannot exceed available copies**. Test both the replies and the final state.

## Catch a race without relying on luck

You could run this bug a thousand times and see it once. Instead, make both students finish reading before either is allowed to write. In the runnable example we count **sales made** starting at zero. Two sales should bring that number to two.

~~~unpack
var gate = new CyclicBarrier(2);
gate|Shared variable|Both workers must arrive at this very same meeting point.
CyclicBarrier|Class|A coordination tool that holds the arrivals until enough participants have called await(). The group can then continue.
2|Participant count|The first worker waits. When the second arrives, both have already copied the starting value.
~~~

Each worker has written down 0. One adds 1 and stores 1. The other adds 1 to its own old 0 and also stores 1. We lost an update. Making the ending predictable lets us compare a fix against exactly the same order of events.

## Atomicity and visibility

An action is atomic for our purpose if other participants cannot observe or interfere with a partially completed decision. Reading a single int and assigning a single int are individually atomic. The whole sequence of reading, checking and writing is not.

Visibility asks a different question. If A writes a field, when must B observe the change? With unsynchronized access a thread can keep seeing stale data. Declaring a field volatile provides visibility and ordering guarantees for that field. Both reads can still occur before the first write. Trace the same schedule above with every access visible. The failure remains.

> Dono students ko latest number dikha. Problem yeh thi ki dono ne number badalne se pehle hi haan bol diya. Sirf visibility se booking safe nahi hoti.

## Protect the whole rule

~~~java
synchronized boolean borrow() {
    if (copies == 0) return false;
    copies--;
    return true;
}
~~~

An instance synchronized method uses the current object’s monitor. If both calls use this same object, only one can enter the method at a time. On release, a later acquisition of that monitor makes the earlier protected writes visible. Every access that participates in the rule must use the same coordination.

A single AtomicInteger with a conditional compare-and-set loop can also implement this counter. An atomic decrement after a separate check is insufficient. It moves the vulnerability to the gap between the two operations.

## Move from a JVM to a service

Two application replicas have different Java objects. Each could acquire its own monitor and decide independently. For a database-backed library, make the condition part of the database write.

~~~sql
UPDATE books SET copies = copies - 1
WHERE id = 7 AND copies > 0;
~~~

A matching update changes one row. Zero affected rows means no eligible book was updated. Write the loan in the same transaction and roll back both changes if it fails. If clients retry after a lost response, give each borrowing intent a unique ID so a replay cannot accidentally create another loan.

**Explain it aloud.** “I can show an interleaving where two requests win. A lock fixes the shared object only inside one process. For multiple replicas I put the condition and update together in the authoritative store and test that exactly one loan commits.”

## Reproduce a lost update every time

Debugging can accidentally serialize threads. A barrier deliberately waits until both workers have copied zero. Each writes one regardless of which resumes first.

~~~java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class LostUpdate {
    static volatile int sold;

    public static void main(String[] args) throws Exception {
        var gate = new CyclicBarrier(2);
        var safe = new AtomicInteger();
        Runnable sale = () -> {
            int observed = sold;
            try {
                gate.await();
            } catch (Exception e) {
                throw new AssertionError(e);
            }
            sold = observed + 1;
            safe.incrementAndGet();
        };
        Thread a = new Thread(sale), b = new Thread(sale);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(sold);
        System.out.println(safe.get());
    }
}
~~~

~~~output
1
2
~~~

The two results measure the same two sales. On the first path both workers copied \`sold\` while it was 0. The barrier releases them only after both reads. Each writes \`0 + 1\`. Whichever one writes last leaves the field at 1. Even a \`volatile\` field permits that sequence.

The second path uses \`safe.incrementAndGet()\` on an AtomicInteger. One operation changes 0 to 1 and the other changes 1 to 2. \`a.join()\` and \`b.join()\` keep the print statements from running until both tasks have finished.

There is a subtle danger when fixing the first path. If you hold a shared lock while waiting at the two-person barrier, the first thread can keep the other outside forever. Arrange the test so both workers can reach the meeting point before either takes the lock.`,
};
