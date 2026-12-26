export default {
  topic: "java",
  id: "locks",
  name: "Locks & coordination",
  title: "When threads wait for each other",
  related: ["deadlock", "wait"],
  drills: [
    {
      id: "sync-constructor",
      section: "Locks & coordination",
      title: "Can a constructor be synchronized?",
      answer:
        "The synchronized modifier is illegal on a constructor. Keep a new object private to construction until it is initialized.",
      followUp: "Can a constructor protect access to shared state?",
      reply:
        "Yes. Use a block with the correct shared lock and avoid letting this escape.",
    },
    {
      id: "intrinsic-owner",
      section: "Locks & coordination",
      title: "Which monitor does a synchronized method acquire?",
      answer:
        "An instance method uses this. A static synchronized method uses the declaring Class object. Those are different locks.",
      followUp: "How can I check ownership?",
      reply:
        "Thread.holdsLock(object) checks whether the current thread owns that intrinsic monitor.",
    },
    {
      id: "locks-1",
      section: "Locks & coordination",
      title: "What is starvation versus deadlock?",
      answer:
        "In deadlock a group cannot progress because of a dependency cycle. In starvation others make progress while one participant repeatedly misses access.",
      followUp: "Can a fair lock help?",
      reply:
        "It can reduce unfair lock acquisition, sometimes at a throughput cost. It cannot guarantee OS scheduling or fix a lock cycle.",
    },
    {
      id: "locks-2",
      section: "Locks & coordination",
      title: "How is livelock different?",
      answer:
        "Participants keep reacting and changing state but never complete useful work. Two workers repeatedly backing off together are an example.",
      followUp: "How can you reduce it?",
      reply:
        "Use a consistent ordering rule or randomized bounded retries with a deadline.",
    },
    {
      id: "locks-3",
      section: "Locks & coordination",
      title: "Why is notifyAll() sometimes safer than notify()?",
      answer:
        "Several conditions can share one monitor. Waking one arbitrary waiter may wake a thread whose condition is false.",
      followUp: "Why still use a while loop around wait()?",
      reply:
        "The condition may have changed again, or the wakeup may be spurious. Recheck after obtaining the monitor.",
    },
    {
      id: "locks-4",
      section: "Locks & coordination",
      scenario: true,
      title: "Can a single-thread executor deadlock without synchronized?",
      answer:
        "Yes. Its only worker can submit another task to that executor and block waiting for the result. The queued task can never start.",
      followUp: "How do you remove the cycle?",
      reply:
        "Compose stages without blocking that worker, or execute dependent work directly when appropriate.",
    },
  ],
  body: `Two transfers are running. One sends money from wallet A to B. The other sends money from B to A. Both developers remembered to lock the wallets. Yet both transfers freeze. A lock can protect data and still leave the program unable to make progress.

## One key for two wallets

Imagine each wallet has a key. A transfer must hold both keys to move money. The first transfer picks up A’s key. Another picks up B’s key. Each now waits for the key the other holds. This circular wait is called a deadlock.

~~~sequence
Transfer 1|Holds A|The first transfer needs A and B. It takes A, then pauses.
Transfer 2|Holds B|The reverse transfer takes B. It cannot take A until the first transfer releases it.
Both wait|A ↔ B|Each waits for the other. If everyone takes the lower wallet ID first, the second transfer must wait before taking either key.
~~~

~~~unpack
ReentrantLock lock = new ReentrantLock();
ReentrantLock|Class|Java supplies a lock the same owning thread can acquire again. Each successful acquisition needs a matching release.
lock|Shared reference|Callers protecting the same resource must agree on the same lock object.
new ReentrantLock()|Constructor call|Create an unlocked object. Acquiring it is a separate operation, lock.lock().
~~~

One shared lock around every transfer is easier to reason about, but unrelated wallets also have to wait. Per-wallet locks allow more work at once and require the ordering rule above.

## What a monitor protects

An instance synchronized method locks \`this\`. A static synchronized method locks the Class object. A synchronized block locks the object named in parentheses. Different lock objects do not exclude one another. Two methods with synchronized in their declarations may still run at the same time.

A lock is **reentrant** when its owner can acquire it again. This lets one synchronized instance method call another on the same object without blocking itself. The runtime releases a synchronized block’s monitor when control exits, including on an exception.

## Draw a deadlock

| Time | Transfer A → B | Transfer B → A |
| --- | --- | --- |
| 1 | Acquires A | Starts |
| 2 | Holds A | Acquires B |
| 3 | Waits for B | Holds B |
| 4 | Still waiting | Waits for A |

Both hold something the other needs. Neither can reach the unlock step. In a thread dump, look for the lock each thread owns and the one it is requesting. Draw arrows from waiters to owners. A cycle is the clue.

Give wallets permanent unique numeric IDs. In **every** transfer lock the lower ID first, then the higher ID. Either direction now begins with the same first wallet. The second thread waits without holding the other resource. Handle a same-wallet transfer explicitly. The approach assumes callers use the same lock for each wallet identity.

## Coordinating a producer and a consumer

A printer worker needs to wait for print jobs. Continually polling an empty list wastes CPU. Sleeping for one second on every miss adds avoidable delay. A BlockingQueue can put the worker to sleep until work arrives.

~~~java
BlockingQueue<String> jobs = new ArrayBlockingQueue<>(10);
// In the producer
boolean accepted = jobs.offer("receipt-17");
// In the worker
String id = jobs.take();
~~~

\`offer()\` returns false if the bounded queue is full. Decide how to report that result. \`take()\` waits for an item and can be interrupted. A bounded queue gives a real overload signal instead of turning every extra request into another retained object.

## When you need explicit locks

ReentrantLock provides options such as timed acquisition and interruptible locking. With that flexibility comes a responsibility to release it.

~~~java
lock.lock();
try {
    updateBothBalances();
} finally {
    lock.unlock();
}
~~~

For a timed call such as \`lock.tryLock(1, TimeUnit.SECONDS)\`, only enter the protected block and unlock if acquisition succeeded. Never call a slow payment provider while holding a hot application lock. Copy what you need, perform the remote step outside the lock and revalidate the state before committing.

> Lock kitni der rakha aur kis order mein liya, dono matter karte hain. Network call ke time doosre customers ko line mein mat roko.

## Verify a lock is released on failure

A lock must be released by its owner even when validation fails. Use a finally block and inspect the lock after the call.

~~~java
import java.util.concurrent.locks.ReentrantLock;

public class Unlock {
    static void reserve(ReentrantLock lock, int amount) {
        lock.lock();
        try {
            if (amount < 1) throw new IllegalArgumentException("Invalid");
            System.out.println(amount);
        } finally {
            lock.unlock();
        }
    }

    public static void main(String[] args) throws Exception {
        var lock = new ReentrantLock();
        try {
            reserve(lock, 0);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(lock.isLocked());
        reserve(lock, 1);
    }
}
~~~

~~~output
Invalid
false
1
~~~

The first call \`reserve(lock, 0)\` takes the lock and rejects the amount. On the way out, the \`finally\` block still calls \`lock.unlock()\`. The caller prints Invalid. The following \`lock.isLocked()\` gives false, showing the lock was released on this error path.

The final call uses a valid amount and prints 1. Would that prove cleanup worked by itself? No. A ReentrantLock lets its current owner acquire it again. Both calls here happen on the same thread.

Temporarily remove the release in this local example. The middle result becomes true, yet the last call can still print 1. A different thread trying to acquire that lock could remain blocked. Restore the release and test the failure path as well as the successful one.`,
};
