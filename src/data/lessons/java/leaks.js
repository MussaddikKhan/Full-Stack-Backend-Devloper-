export default {
  topic: "java",
  id: "leaks",
  name: "Leaks & reference types",
  title: "Why does a closed screen still use memory?",
  related: [],
  drills: [
    {
      id: "leaks-1",
      section: "Leaks & reference types",
      title: "Why did adding System.gc() leave every screen in memory?",
      answer:
        "Each screen still has a strong path through the callback list. A request for collection cannot remove a live subscription.",
      followUp: "What is the smallest fix?",
      reply:
        "Return a subscription handle at registration and have its close() remove the stored callback, including on errors.",
      scenario: true,
    },
    {
      id: "leaks-2",
      section: "Leaks & reference types",
      title: "What is retained size compared with shallow size?",
      answer:
        "Shallow size counts the object's own storage. Retained size includes objects that would also become unreachable if that object disappeared.",
      followUp: "Can a small list retain a large heap?",
      reply:
        "Yes. A small list can be the only path to thousands of screens and their order data.",
    },
    {
      id: "leaks-3",
      section: "Leaks & reference types",
      title: "Can a WeakHashMap still keep its keys alive?",
      answer:
        "Values are strongly held. A value pointing back to its key gives that key a strong route through the map.",
      followUp: "What should I inspect?",
      reply:
        "Follow paths from values back to keys, including callbacks and enclosing objects.",
    },
    {
      id: "leaks-4",
      section: "Leaks & reference types",
      title: "Why did a weak listener stop receiving updates?",
      answer:
        "If nobody else owns the callback strongly, it can disappear while the screen still expects notifications.",
      followUp: "How can I make its lifetime clear?",
      reply:
        "Keep a strong registration handle while the screen is active and close it when the screen leaves.",
      scenario: true,
    },
    {
      id: "leaks-5",
      section: "Leaks & reference types",
      title: "Why copy WeakReference.get() into a local variable?",
      answer:
        "A second get() can return null after a successful first check. One local strong reference keeps the object usable while you work with it.",
      followUp: "What if the first read returns null?",
      reply:
        "Treat it as a miss. Recreate the value or skip work according to the contract.",
    },
  ],
  check: [
    "Which observation best demonstrates that closing a screen releases its subscription?",
    0,
    [
      "Registrations return to baseline after each visit",
      "It tests ownership directly without guessing when GC runs.",
    ],
    [
      "The process used less memory once",
      "Many other allocations and collections affect that number.",
    ],
    [
      "A local variable was set to null",
      "The list can still reach the screen.",
    ],
  ],
  body: `Opening an order screen subscribes it to price updates. Closing it removes the screen from view. After opening a thousand orders, every price change still calls a thousand listeners. The garbage collector is doing its job. We forgot to tell the application which objects it can let go.

## Draw the path that keeps a screen alive

A **strong reference** is the ordinary link you create when storing an object in a field or list. As long as a chain of these links connects a live root to an object, Java keeps that object usable.

~~~sequence
Live class|PriceFeed|The application still uses this class. Its static listener list survives across requests.
List entry|Callback|A list slot holds a method reference created for one screen.
Receiver|Screen|The callback needs the screen to call its method. That screen can hold a large order and image data.
~~~

> Screen band ho gayi, par list mein callback abhi bhi hai. Us callback ko chalane ke liye screen chahiye. Isliye GC ke liye woh screen abhi bhi kaam ki hai.

Setting a local screen variable to null removes just one route. The route through the list still exists. A cycle of objects by itself is fine when **no** path from a live root reaches that cycle.

## Reproduce the leak without waiting for GC

~~~unpack
Runnable listener = screen::refresh;
Runnable|Java interface|Its run() method takes no arguments and returns no value.
listener|Variable|Save this exact callback so we can remove the same object later.
screen::refresh|Bound method reference|Calling the listener will run refresh() on this screen. That is why the callback keeps its receiver reachable.
~~~

~~~java
import java.util.*;

public class PriceFeed {
    static final List<Runnable> listeners = new ArrayList<>();

    static class Screen {
        int refreshes;
        void refresh() { refreshes++; }
    }

    static void visit(boolean cleanUp) {
        Screen screen = new Screen();
        Runnable listener = screen::refresh;
        listeners.add(listener);
        try {
            listener.run();
        } finally {
            if (cleanUp) listeners.remove(listener);
        }
    }

    public static void main(String[] args) throws Exception {
        for (int i = 0; i < 1000; i++) visit(false);
        System.out.println("Still registered " + listeners.size());
        listeners.clear();
        for (int i = 0; i < 1000; i++) visit(true);
        System.out.println("Still registered " + listeners.size());
    }
}
~~~

~~~output
Still registered 1000
Still registered 0
~~~

We measure something the program controls, the number of registrations left after closing. Clearing the list resets this experiment between runs. In a service that would drop active subscribers as well. Remove only the subscription you own. Calling \`remove(screen::refresh)\` creates a method reference expression again and is not guaranteed to find the first listener.

## Prove the cause in a running application

1. Repeat a fixed number of visits, then leave the service idle. Compare live object counts after similar collections over several rounds. A heap that rises and falls is normal. A rising baseline deserves investigation.
2. In a controlled environment, use \`jcmd -l\` to identify the process. Run \`jcmd PID GC.class_histogram\` with the actual process number. Look for a growing screen count. A count identifies a suspect, not its owner.
3. If needed, capture \`jcmd PID GC.heap_dump orders.hprof\`. Both diagnostics can pause the application. Check disk space and restrict access because a dump can contain customer data. In a heap analyzer, choose a screen and inspect **Paths to GC Roots**. Follow the callback back to the list.
4. Remove registrations on every close path and repeat the same test. If the count stays flat but process memory still climbs, consider native buffers, thread stacks and other memory outside the Java heap.

## Choose a reference for the lifetime you need

| Kind | What can happen | A practical rule |
|---|---|---|
| Strong | The object stays while strongly reachable | Explicitly remove finished work |
| SoftReference | The JVM can clear softly reachable data under pressure | Keep a real cache size limit if memory must be predictable |
| WeakReference | The collector can clear the link once only weakly reachable | Read get() once and check for null before using it |
| PhantomReference | get() always returns null and a queue can signal reclamation eligibility | Track cleanup metadata separately from the object |

A \`ReferenceQueue\` lets code learn about processed references. It cannot guarantee a prompt deadline for closing a socket. Use try-with-resources for that.`,
};
