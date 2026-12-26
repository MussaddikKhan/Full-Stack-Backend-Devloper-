export default {
  topic: "java",
  id: "rw-locks",
  name: "Read, write & optimistic locks",
  title: "Could a reader see a price that never existed?",
  related: [],
  drills: [
    {
      id: "rw-locks-1",
      section: "Read, write & optimistic locks",
      title: "What does validate(ticket) actually prove?",
      answer:
        "For a valid recent stamp it checks that no write lock was acquired since that stamp was obtained. A failed check means discard the tentative copy.",
      followUp: "Does a successful check freeze the offer?",
      reply:
        "No. A writer can enter right after validation. Use the copied values for a snapshot, or protect the whole decision if it changes stock.",
    },
    {
      id: "rw-locks-2",
      section: "Read, write & optimistic locks",
      title: "Can I optimistically traverse a changing HashMap?",
      answer:
        "Avoid it. A traversal can fail or observe a broken intermediate state before validation gets a chance to reject the result.",
      followUp: "What fits an optimistic read?",
      reply:
        "A short copy of a few independent fields whose temporary inconsistency cannot cause damage.",
      scenario: true,
    },
    {
      id: "rw-locks-3",
      section: "Read, write & optimistic locks",
      title: "Why does the fallback copy both fields?",
      answer:
        "Keeping even one old value can mix versions again. The read lock protects the second copy as a unit.",
      followUp: "Should replace() take that read lock too?",
      reply:
        "It changes shared state and needs exclusive write access. A read lock allows other readers.",
    },
    {
      id: "rw-locks-4",
      section: "Read, write & optimistic locks",
      title: "Can a writer become a reader without a gap?",
      answer:
        "With ReentrantReadWriteLock the writer can acquire the read lock before releasing its write lock. This is downgrading.",
      followUp: "Does it work in reverse?",
      reply:
        "No. Release read access before requesting write access and repeat the decision under the write lock.",
    },
    {
      id: "rw-locks-5",
      section: "Read, write & optimistic locks",
      title: "Are read locks always faster for a read-heavy service?",
      answer:
        "Each acquisition still updates shared bookkeeping. For a tiny calculation that overhead can exceed the cost of a simple synchronized block.",
      followUp: "How would you decide?",
      reply:
        "Measure request time and writer wait time with the expected reader count and update rate. Include slow requests as well as averages.",
      scenario: true,
    },
  ],
  check: [
    "The stamp fails validation. Which action can safely produce a total?",
    1,
    [
      "Retry only the subtraction",
      "Arithmetic cannot repair a mixed snapshot.",
    ],
    [
      "Copy both fields under the read lock",
      "Writers cannot change either field during that protected read.",
    ],
    [
      "Use the last field read",
      "That field alone cannot tell us the matching price.",
    ],
  ],
  body: `A checkout shows ₹100 with a ₹10 discount. The next offer is ₹200 with a ₹40 discount. The only valid totals are ₹90 and ₹160. How could a customer see ₹60? Follow the two fields separately.

## Catch the impossible bill

~~~sequence
Read price|100|A reader copies the old price into a local variable.
Replace offer|200 − 40|A writer takes the write lock, changes both fields and unlocks.
Read discount|40|A reader without protection uses the new discount. Mixing two offers produces 100 minus 40.
~~~

> Purana price 100 tha aur naya discount 40. Dono numbers apni jagah sahi hain, lekin ek hi offer ke nahi hain. Isi liye dono ko dobara saath padhna pada.

Making both numbers volatile still leaves room between two reads. We need **one consistent picture** of the offer. If replacing the whole offer is cheap, an immutable record stored in one volatile reference is a simple solution. Read that reference once, then use both fields from it.

## Decide who is allowed inside

The \`ReentrantReadWriteLock\` class provides two locks that cooperate. Several readers can hold its read lock together. A writer needs exclusive access. Everyone protecting this offer must use the same pair.

~~~java
var read = lock.readLock();
read.lock();
try {
    return price - discount;
} finally {
    read.unlock();
}
~~~

If readers often finish before any writer appears, \`StampedLock\` offers a different approach. Copy the fields without locking, then ask whether the copy was trustworthy.

~~~unpack
long ticket = lock.tryOptimisticRead();
long|Primitive type|The stamp is a number. It can be zero if a writer already holds the lock.
ticket|Local variable|Keep this stamp until you finish copying the fields.
lock.tryOptimisticRead()|StampedLock method|Start a read that lets writers continue. Validate before using the result.
~~~

## Force a writer into the gap

Usually a second thread changes an offer at an unpredictable instant. Here we call \`replace()\` between the two reads on purpose. The lock sees a write either way, so every run teaches the same lesson.

~~~java
import java.util.concurrent.locks.StampedLock;

public class OfferRead {
    private final StampedLock lock = new StampedLock();
    private int price = 100;
    private int discount = 10;

    void replace() {
        long stamp = lock.writeLock();
        try {
            price = 200;
            discount = 40;
        } finally {
            lock.unlockWrite(stamp);
        }
    }

    int checkout() {
        long ticket = lock.tryOptimisticRead();
        int p = price;
        replace(); // force the timing we want to study
        int d = discount;
        if (!lock.validate(ticket)) {
            System.out.println("Discard " + (p - d));
            long read = lock.readLock();
            try {
                p = price;
                d = discount;
            } finally {
                lock.unlockRead(read);
            }
        }
        return p - d;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("Charge " + new OfferRead().checkout());
    }
}
~~~

~~~output
Discard 60
Charge 160
~~~

The discarded total is printed only for this experiment. Never charge a card or publish an event before validation. Remove \`replace()\` from checkout and run again. With no writer the original offer passes validation and the result is 90.

## Diagnose a lock upgrade that hangs

With \`ReentrantReadWriteLock\` a cache reader might discover missing data and call \`writeLock().lock()\` while still holding its read lock. The writer needs all readers to leave, including itself. Release the read lock, take the write lock and **check the cache again**. Someone may have filled it during the gap.

A stamped lock is also non-reentrant. Even a single thread can block itself by trying to acquire a write lock it already owns. Keep locked helpers small and make the caller responsible for acquiring the lock once.`,
};
