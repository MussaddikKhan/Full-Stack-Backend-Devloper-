export default {
  topic: "java",
  id: "singleton",
  name: "Double-checked locking",
  title: "How do two first requests share one expensive client?",
  related: [],
  drills: [
    {
      id: "singleton-1",
      section: "Double-checked locking",
      title:
        "Why is volatile needed when construction is already synchronized?",
      answer:
        "The outer read runs without taking the monitor. A volatile publication gives that reader visibility of the client initialization even if it skips the synchronized block.",
      followUp: "Would volatile alone prevent two clients?",
      reply:
        "No. Two callers could still both observe null and start building. The second check under the lock protects construction.",
    },
    {
      id: "singleton-2",
      section: "Double-checked locking",
      title: "Why did two services each create a client using this factory?",
      answer:
        "Each new ShippingClient owns its own field and monitor. The rule is one successful initialization per factory instance.",
      followUp: "How do I share it across services?",
      reply:
        "Supply the same factory or the same configured client to both. Agree on which component closes it.",
      scenario: true,
    },
    {
      id: "singleton-3",
      section: "Double-checked locking",
      title: "What if new Client() throws?",
      answer:
        "The assignment never completes, so the field stays null. A later caller can try again.",
      followUp: "Could that overwhelm a failing dependency?",
      reply:
        "Yes. Limit retries, delay new attempts and report the original cause instead of letting every request retry immediately.",
    },
    {
      id: "singleton-4",
      section: "Double-checked locking",
      title: "Is a static holder unique across the whole deployment?",
      answer:
        "Each defining class loader gets its own class and static fields. Separate processes also have independent instances.",
      followUp: "Can it issue globally unique order numbers?",
      reply:
        "A shared durable allocator or a suitable distributed ID scheme is needed across processes.",
    },
    {
      id: "singleton-5",
      section: "Double-checked locking",
      title: "Is a safely published client safe to reconfigure while in use?",
      answer:
        "Publication covers initial state. Two callers can still race on later changes such as editing a shared timeout field.",
      followUp: "What would you do for per-request deadlines?",
      reply:
        "Pass each request its own options or deadline. Keep the shared client configuration stable.",
      scenario: true,
    },
  ],
  check: [
    "Which value must the second null check inspect?",
    2,
    [
      "The original local copy",
      "That copy cannot show what another caller just built.",
    ],
    [
      "The number of waiting threads",
      "A waiting count says nothing about initialization.",
    ],
    [
      "A fresh read of client inside the lock",
      "It sees the assignment performed by the previous owner.",
    ],
  ],
  body: `Creating a shipping client on every checkout wastes connections. Creating it at startup delays a shop that rarely ships. Suppose we want to create it on the first request and reuse that one instance for the rest of the process. Two requests can be first at exactly the same time.

## Start with the smallest correct design

~~~java
private Client client;
synchronized Client get() {
    if (client == null) client = new Client();
    return client;
}
~~~

Every caller enters the same monitor on this factory. If A is constructing the client, B waits. Once A exits, B can see what A wrote. This is a good starting point. Only consider a more complex path if taking that lock on every read is a measured problem.

## Why the second check exists

Imagine moving the null check outside the synchronized block and putting just construction inside it.

~~~sequence
Request A|null|A finds the field empty and enters the lock. B checks before A has assigned anything.
Request B|null|B waits for the lock, already committed to constructing a client.
Lock opens|Two clients|A has assigned a client and left. Without another check, B builds a second client and overwrites the first.
~~~

> Line mein khade hote waqt counter khali tha. Tumhari baari aane tak koi aur client bana chuka ho sakta hai. Isliye lock milne ke baad dobara check karte hain.

Checking again **inside** the lock fixes duplicate construction. There is still another issue. A later caller that sees a non-null value outside the lock skips synchronization completely. That fast read needs a safe way to see the initialized fields.

~~~unpack
private volatile Client client;
volatile|Publication rule|A caller that reads the published reference also sees writes made before publication.
Client|Class|The object we build only after the first request.
client|Shared field|The outer read and the assignment inside the lock use this same field.
~~~

## Run the fast and slow paths

~~~java
import java.util.concurrent.*;

public class ShippingClient {
    static class Client {
        int timeout;
        Client() { timeout = 500; }
    }
    private volatile Client client;
    private int builds;

    Client get() {
        Client result = client;
        if (result == null) {
            synchronized (this) {
                result = client;
                if (result == null) {
                    result = new Client();
                    builds++;
                    client = result;
                }
            }
        }
        return result;
    }

    public static void main(String[] args) throws Exception {
        ShippingClient factory = new ShippingClient();
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            Future<Client> a = pool.submit(factory::get);
            Future<Client> b = pool.submit(factory::get);
            System.out.println("Same object " + (a.get() == b.get()));
            System.out.println("Built " + factory.builds);
            System.out.println("Timeout " + factory.get().timeout);
        } finally {
            pool.shutdown();
        }
    }
}
~~~

~~~output
Same object true
Built 1
Timeout 500
~~~

Read the method once with an empty field, once after initialization. In the second case a single volatile read fills \`result\` and the method returns immediately. On the slow path, \`result = client\` inside the lock is a fresh read. Rechecking the old local variable would quietly bring back the bug.

Running the example is useful for following the calls. One successful run cannot prove that every possible schedule is safe. The lock and volatile handoff provide that argument.

## Decide whether the factory should exist

For a shared object with no request-specific configuration, class initialization gives a shorter lazy alternative.

~~~java
private static class Holder {
    static final Client INSTANCE = new Client();
}
static Client getShared() {
    return Holder.INSTANCE;
}
~~~

The JVM initializes the holder on first active use. One thread performs initialization and other callers wait for it. Be careful with work that can fail temporarily. If this initializer fails, later uses of the same failed class can see \`NoClassDefFoundError\`. An explicit factory can decide when to retry. A managed service can also own shutdown of the client and tests can inject a substitute.`,
};
