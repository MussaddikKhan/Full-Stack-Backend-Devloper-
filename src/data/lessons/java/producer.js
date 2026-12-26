export default {
  topic: "java",
  id: "producer",
  name: "Producer & consumer",
  title: "How do two threads share one empty slot?",
  related: [],
  drills: [
    {
      id: "producer-1",
      section: "Producer & consumer",
      title: "Why can replacing while with if lose a delivery?",
      answer:
        "A waiting consumer may wake up without work or lose the race to another consumer. With if it can return null from the open shop and stop early. A loop checks the actual shelf state again.",
      followUp: "Does notifyAll() reserve a parcel for each waiter?",
      reply:
        "No. It lets waiters compete to regain the monitor. Only the first one finding the parcel can take it.",
    },
    {
      id: "producer-2",
      section: "Producer & consumer",
      title: "Why did a polling loop using Thread.sleep() freeze the baker?",
      answer:
        "Sleeping inside synchronized take() keeps the shelf monitor. The baker needs that same monitor to put anything on the empty shelf.",
      followUp: "Can I call wait() outside synchronized instead?",
      reply:
        "Calling wait() without owning the target monitor throws IllegalMonitorStateException. Check the condition and wait under the same monitor.",
      scenario: true,
    },
    {
      id: "producer-3",
      section: "Producer & consumer",
      title: "Why wake producers and consumers together?",
      answer:
        "Both wait on the same object. A single notification can select someone whose condition is still false and leave the needed worker asleep.",
      followUp: "Can I wake just the right group?",
      reply:
        "Use a ReentrantLock with two Condition objects for available space and available items. Signal the relevant group after each change.",
    },
    {
      id: "producer-4",
      section: "Producer & consumer",
      title: "What if delivery fails after take() returns?",
      answer:
        "The shelf is already empty. A process failure can lose that parcel. For important deliveries, keep a durable record until the driver acknowledges success.",
      followUp: "What if the acknowledgement gets lost?",
      reply:
        "Expect redelivery and make the final update safe to repeat using the parcel ID.",
      scenario: true,
    },
    {
      id: "producer-5",
      section: "Producer & consumer",
      title: "What should a blocked producer do on shutdown?",
      answer:
        "The close operation records closure and wakes waiters. After regaining the lock, put() checks closed and rejects the new parcel.",
      followUp: "Why reject null parcels?",
      reply:
        "We reserved null to mean empty. A null parcel would look exactly like no work.",
    },
  ],
  check: [
    "The baker closes the shelf while B is still on it. What happens next?",
    2,
    ["B is discarded", "Closing only changes the closed flag."],
    [
      "The next take() waits forever",
      "Neither a full nor a closed shelf satisfies the waiting condition.",
    ],
    [
      "The driver takes B and then gets null",
      "Only a closed and empty shelf ends the loop.",
    ],
  ],
  body: `A bakery has room for one parcel on the pickup shelf. If the baker puts B on top of A, the driver loses an order. If the driver reaches for an empty shelf, there is nothing to deliver. Let's make both mistakes impossible, including when the shop closes.

## Write the rules before the threads

Call the baker a **producer** and the driver a **consumer**. We need three facts. A parcel can go in only when the shelf is empty and open. A parcel can come out whenever the shelf is full. An empty **closed** shelf means the driver can go home.

In Java the shelf is one object. Its monitor is the lock that every synchronized instance method on that object uses. Only one caller at a time can inspect and change the parcel under that lock.

~~~unpack
while (parcel == null && !closed) wait();
while|Loop|After getting the lock back, check the facts again. Another driver could already have taken the parcel.
parcel == null && !closed|Reason to wait|There is no work now but another parcel may arrive.
wait()|Object method|Release this shelf’s monitor and wait. Before returning, the caller must own that monitor again.
~~~

## Follow one possible delivery

~~~sequence
Driver|Empty|The driver calls take(). Waiting releases the lock so the baker can enter put().
Baker|A|The baker stores A and calls notifyAll(). The baker still owns the lock until put() exits.
Driver|Empty|The driver regains the monitor, removes A and wakes anyone waiting for space. Now B can go in.
~~~

> Driver ko jagana aur parcel uske haath mein de dena alag baatein hain. Lock wapas milne tak koi aur parcel le sakta hai. Isliye \`while\` se phir check karte hain.

There is another valid start. If A arrives first, the notification can pass with nobody listening. The driver still finds A because the parcel stays on the shelf. The field holds the information. A notification is only a reason to look again.

## Run two deliveries and close the shop

~~~java
import java.util.Objects;

public class ParcelShelf {
    private String parcel;
    private boolean closed;

    synchronized void put(String item) throws InterruptedException {
        while (parcel != null && !closed) wait();
        if (closed) throw new IllegalStateException("closed");
        parcel = Objects.requireNonNull(item);
        notifyAll();
    }

    synchronized String take() throws InterruptedException {
        while (parcel == null && !closed) wait();
        if (parcel == null) return null;
        String result = parcel;
        parcel = null;
        notifyAll();
        return result;
    }

    synchronized void close() {
        closed = true;
        notifyAll();
    }

    public static void main(String[] args) throws Exception {
        ParcelShelf shelf = new ParcelShelf();
        Thread driver = new Thread(() -> {
            try {
                String item;
                while ((item = shelf.take()) != null) {
                    System.out.println("Delivered " + item);
                }
            } catch (InterruptedException stop) {
                Thread.currentThread().interrupt();
            } finally {
                shelf.close();
            }
        });
        driver.start();
        try {
            shelf.put("A");
            shelf.put("B");
        } finally {
            shelf.close();
        }
        driver.join();
        System.out.println("Closed");
    }
}
~~~

~~~output
Delivered A
Delivered B
Closed
~~~

Putting B proves that A has left the shelf. It says nothing about whether the driver has printed A yet. Closing leaves B available for pickup. Finally, \`driver.join()\` makes the main thread wait for the driver to finish, so the last message really is last.

## Debug a shop that never closes

A common bug is calling \`driver.join()\` before \`shelf.close()\`. Read a thread dump. Main waits in \`Thread.join()\` and the driver waits in \`Object.wait()\` inside \`take()\`. The only caller able to signal closure is waiting for the caller that needs that signal. Move closure before the join, and put it in a finally block so a producer failure still wakes the driver.

For a service, prefer a bounded \`ArrayBlockingQueue\` for the handoff. Its \`put()\` and \`take()\` handle space and waiting. Plan how workers exit too. A queue does not acquire our shelf's \`close()\` method just because it can block.`,
};
